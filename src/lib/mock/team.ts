import type { ProviderPersona } from "@/lib/auth/types";
import type { WorkerInvite } from "@/lib/auth/types";
import { DEMO_ACCOUNTS } from "@/lib/auth/constants";
import { uid } from "./delay";
import { documentsForScope } from "./documents";
import { allJobs } from "./jobs";
import { performanceSnapshotForUser, ratingsForProvider } from "./performance";
import { SEED_EARNINGS } from "./seeds";
import { SEED_INVITES, SEED_TEAM } from "./seeds";
import type { TeamMember } from "./types";

const KEY_TEAM_PATCH = "servygo.mock.team.memberPatches";
const KEY_INVITES_EXTRA = "servygo.mock.team.invitesExtra";
const KEY_SUSPEND = "servygo.mock.team.suspendMeta";
const KEY_ROLES = "servygo.mock.team.roleScopes";
const KEY_DOC_REQ = "servygo.mock.team.docReplacementRequests";

export const MOCK_ORG_ID = DEMO_ACCOUNTS.company.organizationId;
export const MOCK_ORG_NAME = DEMO_ACCOUNTS.company.organizationName;

export function isCompanyPersona(persona: ProviderPersona | undefined): boolean {
  return persona === "company";
}

function readMemberPatches(): Record<string, Partial<TeamMember>> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY_TEAM_PATCH);
    return raw ? (JSON.parse(raw) as Record<string, Partial<TeamMember>>) : {};
  } catch {
    return {};
  }
}

function writeMemberPatches(next: Record<string, Partial<TeamMember>>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY_TEAM_PATCH, JSON.stringify(next));
    window.dispatchEvent(new Event("storage"));
  } catch {
    /* ignore */
  }
}

function mergeMembers(): TeamMember[] {
  const patches = readMemberPatches();
  return SEED_TEAM.map((m) => ({ ...m, ...(patches[m.id] ?? {}) }));
}

export function teamRoster(): TeamMember[] {
  return mergeMembers()
    .filter((m) => m.status !== "removed")
    .slice()
    .sort((a, b) => a.lastName.localeCompare(b.lastName));
}

export function teamMemberById(id: string): TeamMember | null {
  const m = mergeMembers().find((x) => x.id === id);
  return m && m.status !== "removed" ? m : null;
}

export function teamMemberByIdIncludingRemoved(id: string): TeamMember | null {
  return mergeMembers().find((x) => x.id === id) ?? null;
}

export type RosterFilters = {
  query: string;
  status: "all" | TeamMember["status"];
  role: "all" | TeamMember["role"];
  coverage: string;
};

export function filterRoster(
  members: TeamMember[],
  f: RosterFilters
): TeamMember[] {
  let rows = members;
  const q = f.query.trim().toLowerCase();
  if (q) {
    rows = rows.filter(
      (m) =>
        `${m.firstName} ${m.lastName}`.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.title?.toLowerCase().includes(q)
    );
  }
  if (f.status !== "all") {
    rows = rows.filter((m) => m.status === f.status);
  }
  if (f.role !== "all") {
    rows = rows.filter((m) => m.role === f.role);
  }
  if (f.coverage.trim()) {
    const c = f.coverage.trim().toLowerCase();
    rows = rows.filter((m) =>
      (m.coverageLabels ?? []).some((l) => l.toLowerCase().includes(c))
    );
  }
  return rows;
}

function readInvitesExtra(): WorkerInvite[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY_INVITES_EXTRA);
    return raw ? (JSON.parse(raw) as WorkerInvite[]) : [];
  } catch {
    return [];
  }
}

function writeInvitesExtra(rows: WorkerInvite[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY_INVITES_EXTRA, JSON.stringify(rows));
    window.dispatchEvent(new Event("storage"));
  } catch {
    /* ignore */
  }
}

export function allInvites(): WorkerInvite[] {
  const byToken = new Map<string, WorkerInvite>();
  for (const i of SEED_INVITES) byToken.set(i.token, { ...i });
  for (const i of readInvitesExtra()) byToken.set(i.token, { ...i });
  return [...byToken.values()].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function pendingInvitesTable(): WorkerInvite[] {
  return allInvites().filter((i) =>
    ["pending", "expired"].includes(i.status)
  );
}

export type CreateInviteInput = {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  title?: string;
  coverageNote?: string;
  welcomeNote?: string;
  channel: "email" | "sms";
  adminUserId: string;
};

export function createInvite(input: CreateInviteInput): WorkerInvite {
  const row: WorkerInvite = {
    token: uid("inv"),
    organizationId: MOCK_ORG_ID,
    organizationName: MOCK_ORG_NAME,
    invitedEmail: input.email.trim(),
    invitedPhone: input.phone?.trim() || undefined,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    title: input.title?.trim() || undefined,
    coverageNote: input.coverageNote?.trim() || undefined,
    welcomeNote: input.welcomeNote?.trim() || undefined,
    status: "pending",
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    createdBy: input.adminUserId,
    createdAt: new Date().toISOString(),
  };
  const extra = readInvitesExtra();
  extra.unshift(row);
  writeInvitesExtra(extra);
  return row;
}

export function resendInvite(token: string): WorkerInvite | null {
  const list = allInvites();
  const row = list.find((i) => i.token === token);
  if (!row || row.status !== "pending") return null;
  const next: WorkerInvite = {
    ...row,
    lastNudgedAt: new Date().toISOString(),
  };
  persistInvite(next);
  return next;
}

export function revokeInvite(token: string): WorkerInvite | null {
  const row = allInvites().find((i) => i.token === token);
  if (!row || row.status !== "pending") return null;
  const next = { ...row, status: "revoked" as const };
  persistInvite(next);
  return next;
}

function persistInvite(next: WorkerInvite) {
  const seedTokens = new Set(SEED_INVITES.map((i) => i.token));
  if (seedTokens.has(next.token)) {
    const extra = readInvitesExtra().filter((e) => e.token !== next.token);
    extra.unshift(next);
    writeInvitesExtra(extra);
    return;
  }
  const extra = readInvitesExtra().map((e) =>
    e.token === next.token ? next : e
  );
  if (!extra.some((e) => e.token === next.token)) extra.unshift(next);
  writeInvitesExtra(extra);
}

export type BulkInviteRow = {
  line: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  title?: string;
  errors: string[];
  valid: boolean;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseBulkInviteText(text: string): BulkInviteRow[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const rows: BulkInviteRow[] = [];
  let lineNo = 0;
  for (const line of lines) {
    lineNo++;
    if (!line) continue;
    const parts = line.split(",").map((p) => p.trim());
    const errors: string[] = [];
    let firstName = "";
    let lastName = "";
    let email = "";
    let phone: string | undefined;
    let title: string | undefined;

    if (parts.length >= 3) {
      [firstName, lastName, email] = parts;
      phone = parts[3] || undefined;
      title = parts[4] || undefined;
    } else {
      const sp = line.split(/\s+/);
      if (sp.length >= 2) {
        firstName = sp[0] ?? "";
        lastName = sp[1] ?? "";
        email = sp[2] ?? "";
      } else {
        errors.push("Need at least first name, last name, email");
      }
    }

    if (!firstName) errors.push("First name required");
    if (!lastName) errors.push("Last name required");
    if (!email) errors.push("Email required");
    else if (!EMAIL_RE.test(email)) errors.push("Invalid email");

    rows.push({
      line: lineNo,
      firstName,
      lastName,
      email,
      phone,
      title,
      errors,
      valid: errors.length === 0,
    });
  }
  return rows;
}

export function submitBulkInvites(
  rows: BulkInviteRow[],
  adminUserId: string
): number {
  const ok = rows.filter((r) => r.valid);
  for (const r of ok) {
    createInvite({
      firstName: r.firstName,
      lastName: r.lastName,
      email: r.email,
      phone: r.phone,
      title: r.title,
      channel: "email",
      adminUserId,
    });
  }
  return ok.length;
}

export function todaysJobsForWorker(workerId: string) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return allJobs().filter((j) => {
    if (j.assignedTo !== workerId) return false;
    const t = new Date(j.scheduledFor).getTime();
    return t >= start.getTime() && t < end.getTime();
  });
}

export type SuspendMeta = {
  reason: string;
  effectiveUntil?: string;
  acknowledged: boolean;
  updatedAt: string;
};

export function getSuspendMeta(workerId: string): SuspendMeta | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY_SUSPEND);
    const map = raw ? (JSON.parse(raw) as Record<string, SuspendMeta>) : {};
    return map[workerId] ?? null;
  } catch {
    return null;
  }
}

export function setWorkerSuspended(
  workerId: string,
  meta: Omit<SuspendMeta, "updatedAt"> & { updatedAt?: string }
) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(KEY_SUSPEND);
    const map = raw ? (JSON.parse(raw) as Record<string, SuspendMeta>) : {};
    map[workerId] = {
      ...meta,
      updatedAt: meta.updatedAt ?? new Date().toISOString(),
    };
    window.localStorage.setItem(KEY_SUSPEND, JSON.stringify(map));
    const patches = readMemberPatches();
    patches[workerId] = { ...patches[workerId], status: "paused" };
    writeMemberPatches(patches);
    window.dispatchEvent(new Event("storage"));
  } catch {
    /* ignore */
  }
}

export function reactivateWorker(workerId: string) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(KEY_SUSPEND);
    const map = raw ? (JSON.parse(raw) as Record<string, SuspendMeta>) : {};
    delete map[workerId];
    window.localStorage.setItem(KEY_SUSPEND, JSON.stringify(map));
    const patches = readMemberPatches();
    const seed = SEED_TEAM.find((m) => m.id === workerId);
    const baseline = seed?.status === "invited" ? "invited" : "active";
    patches[workerId] = { ...patches[workerId], status: baseline };
    writeMemberPatches(patches);
    window.dispatchEvent(new Event("storage"));
  } catch {
    /* ignore */
  }
}

export type ExitChecklist = {
  openAssignments: number;
  pendingEarningsCad: number;
};

export function workerExitChecklist(workerId: string): ExitChecklist {
  const openAssignments = allJobs().filter(
    (j) =>
      j.assignedTo === workerId &&
      !["completed", "cancelled"].includes(j.status)
  ).length;
  const pendingEarningsCad = SEED_EARNINGS.filter(
    (e) => e.recipientId === workerId && e.status === "pending"
  ).reduce((s, e) => s + e.net + (e.tip ?? 0), 0);
  return { openAssignments, pendingEarningsCad };
}

export function markWorkerRemoved(workerId: string) {
  const patches = readMemberPatches();
  patches[workerId] = { ...patches[workerId], status: "removed" };
  writeMemberPatches(patches);
}

export function workerDocumentsSummary(workerId: string) {
  return documentsForScope("company", DEMO_ACCOUNTS.company.id).filter(
    (d) => d.ownerId === workerId
  );
}

export function workerPerformanceBundle(workerId: string) {
  return {
    snapshot: performanceSnapshotForUser(workerId),
    reviews: ratingsForProvider(workerId).slice(0, 5),
  };
}

/** FR-12.11 — mock role templates + editable scopes (localStorage). */
export type TeamRoleDefinition = {
  id: string;
  label: string;
  description: string;
  scopes: string[];
};

export const DEFAULT_TEAM_ROLES: TeamRoleDefinition[] = [
  {
    id: "field-cleaner",
    label: "Field cleaner",
    description: "Residential / commercial cleaning visits.",
    scopes: [
      "jobs.execute",
      "messages.customer",
      "availability.manageOwn",
      "documents.uploadOwn",
    ],
  },
  {
    id: "lawn-tech",
    label: "Lawn technician",
    description: "Route-based outdoor services.",
    scopes: [
      "jobs.execute",
      "messages.customer",
      "availability.manageOwn",
      "documents.uploadOwn",
    ],
  },
  {
    id: "dispatcher",
    label: "Dispatcher",
    description: "Assign work and monitor SLAs.",
    scopes: [
      "jobs.assignToWorker",
      "messages.team",
      "availability.manageTeam",
      "team.viewRoster",
    ],
  },
  {
    id: "lead",
    label: "Crew lead",
    description: "Senior field + light coaching.",
    scopes: [
      "jobs.execute",
      "jobs.assignToWorker",
      "messages.customer",
      "messages.team",
      "availability.manageOwn",
      "documents.uploadOwn",
    ],
  },
];

function readRoleOverrides(): Record<string, string[]> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY_ROLES);
    return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

export function teamRolesEffective(): TeamRoleDefinition[] {
  const overrides = readRoleOverrides();
  return DEFAULT_TEAM_ROLES.map((r) => ({
    ...r,
    scopes: overrides[r.id] ?? r.scopes,
  }));
}

export function saveTeamRoleScopes(roleId: string, scopes: string[]) {
  if (typeof window === "undefined") return;
  const o = readRoleOverrides();
  o[roleId] = scopes;
  window.localStorage.setItem(KEY_ROLES, JSON.stringify(o));
  window.dispatchEvent(new Event("storage"));
}

export function recordDocReplacementRequest(workerId: string, docId: string) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(KEY_DOC_REQ);
    const list: { workerId: string; docId: string; at: string }[] = raw
      ? JSON.parse(raw)
      : [];
    list.unshift({
      workerId,
      docId,
      at: new Date().toISOString(),
    });
    window.localStorage.setItem(KEY_DOC_REQ, JSON.stringify(list.slice(0, 50)));
    window.dispatchEvent(new Event("storage"));
  } catch {
    /* ignore */
  }
}

export function invitePreviewBody(inv: Pick<
  WorkerInvite,
  "firstName" | "lastName" | "organizationName" | "title" | "coverageNote" | "welcomeNote"
>): string {
  const name = [inv.firstName, inv.lastName].filter(Boolean).join(" ");
  return [
    `Hi ${name || "there"},`,
    "",
    `You've been invited to join ${inv.organizationName} on Servygo as ${inv.title ?? "a team member"}.`,
    inv.coverageNote ? `Coverage: ${inv.coverageNote}.` : "",
    inv.welcomeNote ? `\nNote from your admin:\n${inv.welcomeNote}` : "",
    "",
    "Tap the link in this message to accept and finish setup (mock).",
    "",
    "— Servygo Provider",
  ]
    .filter(Boolean)
    .join("\n");
}
