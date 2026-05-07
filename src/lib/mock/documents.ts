import type { ProviderPersona } from "@/lib/auth/types";
import { SEED_DOCUMENTS, SEED_TEAM } from "./seeds";
import type {
  DocumentKind,
  DocumentRecord,
  DocumentShelfSection,
  DocumentStatus,
} from "./types";

const STORAGE_DOC_UPSERTS = "servygo.mock.documentUpserts";
const STORAGE_ALERT_STATE = "servygo.mock.complianceAlertState";

export const DOCUMENT_KIND_LABEL: Record<DocumentKind, string> = {
  "government-id": "Government ID",
  "driver-licence": "Driver licence",
  "criminal-check": "Criminal record check",
  "business-licence": "Business licence",
  "insurance-certificate": "Insurance certificate",
  "tax-form": "Tax / GST registration",
  "vehicle-registration": "Vehicle registration",
};

/** Kinds expected for field workers in the org matrix (FR-12 roll-up). */
export const WORKER_REQUIRED_KINDS: DocumentKind[] = [
  "government-id",
  "insurance-certificate",
  "driver-licence",
];

function readDocUpserts(): DocumentRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_DOC_UPSERTS);
    return raw ? (JSON.parse(raw) as DocumentRecord[]) : [];
  } catch {
    return [];
  }
}

function writeDocUpserts(rows: DocumentRecord[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_DOC_UPSERTS, JSON.stringify(rows));
    window.dispatchEvent(new Event("storage"));
  } catch {
    /* ignore */
  }
}

function mergeDocuments(): DocumentRecord[] {
  const map = new Map<string, DocumentRecord>();
  for (const d of SEED_DOCUMENTS) {
    map.set(d.id, { ...d });
  }
  for (const u of readDocUpserts()) {
    map.set(u.id, { ...map.get(u.id), ...u });
  }
  return [...map.values()];
}

export function allDocuments(): DocumentRecord[] {
  return mergeDocuments();
}

function orgWorkerIds(): string[] {
  return SEED_TEAM.filter((m) => m.role === "worker").map((m) => m.id);
}

/**
 * Documents visible in the current session: own records, and for company
 * admins all worker documents under the mock org.
 */
export function documentsForScope(
  persona: ProviderPersona,
  userId: string
): DocumentRecord[] {
  const pool = allDocuments();
  if (persona === "company") {
    const workers = new Set(orgWorkerIds());
    return pool.filter((d) => d.ownerId === userId || workers.has(d.ownerId));
  }
  return pool.filter((d) => d.ownerId === userId);
}

export function documentByIdForUser(
  id: string,
  persona: ProviderPersona,
  userId: string
): DocumentRecord | null {
  const doc = allDocuments().find((d) => d.id === id) ?? null;
  if (!doc) return null;
  const allowed = documentsForScope(persona, userId).some((d) => d.id === id);
  return allowed ? doc : null;
}

export function shelfSectionForKind(
  kind: DocumentKind,
  persona: ProviderPersona
): DocumentShelfSection | null {
  if (kind === "government-id" || kind === "criminal-check") {
    return "identity";
  }
  if (kind === "driver-licence" || kind === "vehicle-registration") {
    return "licence";
  }
  if (kind === "insurance-certificate") {
    return "insurance";
  }
  if (kind === "business-licence" || kind === "tax-form") {
    return persona === "company" ? "business" : "certifications";
  }
  return null;
}

const SECTION_ORDER: DocumentShelfSection[] = [
  "identity",
  "licence",
  "insurance",
  "certifications",
  "business",
];

const SECTION_TITLE: Record<DocumentShelfSection, string> = {
  identity: "Identity & background",
  licence: "Licences & permits",
  insurance: "Insurance",
  certifications: "Certifications",
  business: "Business (organization)",
};

export function shelfSectionsMeta(): {
  id: DocumentShelfSection;
  title: string;
}[] {
  return SECTION_ORDER.map((id) => ({ id, title: SECTION_TITLE[id] }));
}

export function groupDocumentsForShelf(
  persona: ProviderPersona,
  userId: string
): { section: DocumentShelfSection; title: string; docs: DocumentRecord[] }[] {
  const docs = documentsForScope(persona, userId);
  const buckets = new Map<DocumentShelfSection, DocumentRecord[]>();
  for (const s of SECTION_ORDER) buckets.set(s, []);
  for (const d of docs) {
    const sec = shelfSectionForKind(d.kind, persona);
    if (!sec) continue;
    buckets.get(sec)!.push(d);
  }
  return SECTION_ORDER.filter((id) => {
    if (id === "business" && persona !== "company") return false;
    if (id === "certifications" && (buckets.get(id)?.length ?? 0) === 0) {
      return false;
    }
    return true;
  }).map((id) => ({
    section: id,
    title: SECTION_TITLE[id],
    docs: (buckets.get(id) ?? []).slice().sort((a, b) => a.label.localeCompare(b.label)),
  }));
}

function newDocId(): string {
  return `doc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function saveNewDocument(input: {
  ownerId: string;
  kind: DocumentKind;
  label: string;
  issuingAuthority?: string;
  documentNumber?: string;
  expiresAt?: string;
  previewUrls: string[];
}): DocumentRecord {
  const upserts = readDocUpserts();
  const previewUrl = input.previewUrls[0];
  const row: DocumentRecord = {
    id: newDocId(),
    ownerId: input.ownerId,
    kind: input.kind,
    label: input.label || DOCUMENT_KIND_LABEL[input.kind],
    status: "pending-review",
    uploadedAt: new Date().toISOString(),
    expiresAt: input.expiresAt,
    issuingAuthority: input.issuingAuthority,
    documentNumber: input.documentNumber,
    previewUrl,
    decisionLog: [
      {
        at: new Date().toISOString(),
        actor: "You",
        action: "submitted",
        detail: "Uploaded via provider portal (mock).",
      },
    ],
  };
  upserts.push(row);
  writeDocUpserts(upserts);
  return row;
}

export function replaceDocument(input: {
  id: string;
  previewUrls: string[];
  note?: string;
}): DocumentRecord | null {
  const existing = allDocuments().find((d) => d.id === input.id);
  if (!existing) return null;
  const previewUrl = input.previewUrls[0] ?? existing.previewUrl;
  const next: DocumentRecord = {
    ...existing,
    status: "pending-review",
    uploadedAt: new Date().toISOString(),
    verifiedAt: undefined,
    rejectionReason: undefined,
    previewUrl,
    decisionLog: [
      ...(existing.decisionLog ?? []),
      {
        at: new Date().toISOString(),
        actor: "You",
        action: "submitted",
        detail: input.note?.trim() || "Replacement upload (mock).",
      },
    ],
  };
  const upserts = readDocUpserts().filter((u) => u.id !== input.id);
  upserts.push(next);
  writeDocUpserts(upserts);
  return next;
}

export type ComplianceAlertSeverity = "60" | "30" | "7" | "expired";

export type ComplianceAlertRow = {
  id: string;
  documentId: string;
  ownerId: string;
  documentLabel: string;
  kind: DocumentKind;
  severity: ComplianceAlertSeverity;
  expiresAt: string;
  daysRemaining: number;
};

type AlertState = { acknowledgedAt?: string; snoozedUntil?: string };

function readAlertState(): Record<string, AlertState> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_ALERT_STATE);
    return raw ? (JSON.parse(raw) as Record<string, AlertState>) : {};
  } catch {
    return {};
  }
}

function writeAlertState(next: Record<string, AlertState>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_ALERT_STATE, JSON.stringify(next));
    window.dispatchEvent(new Event("storage"));
  } catch {
    /* ignore */
  }
}

function daysUntilExpiry(isoDate: string, nowMs: number): number {
  const end = new Date(isoDate).setHours(23, 59, 59, 999);
  return Math.ceil((end - nowMs) / (24 * 60 * 60 * 1000));
}

function severityFromDays(
  days: number,
  status: DocumentStatus
): ComplianceAlertSeverity | null {
  if (status === "expired" || days < 0) return "expired";
  if (days <= 7) return "7";
  if (days <= 30) return "30";
  if (days <= 60) return "60";
  return null;
}

export function complianceAlertsForUser(
  persona: ProviderPersona,
  userId: string,
  nowMs: number = Date.now()
): ComplianceAlertRow[] {
  const docs = documentsForScope(persona, userId);
  const state = readAlertState();
  const rows: ComplianceAlertRow[] = [];

  for (const d of docs) {
    if (!d.expiresAt) continue;
    if (d.status === "missing" || d.status === "pending-review") continue;

    const days = daysUntilExpiry(d.expiresAt, nowMs);
    const sev = severityFromDays(days, d.status);
    if (!sev) continue;

    const id = `alert_${d.id}`;
    const st = state[id];
    if (st?.snoozedUntil && new Date(st.snoozedUntil).getTime() > nowMs) {
      continue;
    }
    if (st?.acknowledgedAt) {
      continue;
    }

    rows.push({
      id,
      documentId: d.id,
      ownerId: d.ownerId,
      documentLabel: d.label,
      kind: d.kind,
      severity: sev,
      expiresAt: d.expiresAt,
      daysRemaining: days,
    });
  }

  return rows.sort((a, b) => a.daysRemaining - b.daysRemaining);
}

export function acknowledgeComplianceAlert(alertId: string) {
  const state = readAlertState();
  state[alertId] = { ...state[alertId], acknowledgedAt: new Date().toISOString() };
  writeAlertState(state);
}

export function snoozeComplianceAlert(alertId: string, days: number = 3) {
  const state = readAlertState();
  const until = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
  state[alertId] = { ...state[alertId], snoozedUntil: until };
  writeAlertState(state);
}

export type WorkerDocMatrixRow = {
  workerId: string;
  workerName: string;
  cells: {
    kind: DocumentKind;
    doc: DocumentRecord | null;
  }[];
};

export function workerDocumentMatrix(
  persona: ProviderPersona,
  filter: "all" | "missing" | "expiring-soon" = "all"
): WorkerDocMatrixRow[] {
  if (persona !== "company") return [];

  const pool = allDocuments();
  const workers = SEED_TEAM.filter((m) => m.role === "worker");

  const rows: WorkerDocMatrixRow[] = workers.map((w) => {
    const cells = WORKER_REQUIRED_KINDS.map((kind) => {
      const doc =
        pool.find((d) => d.ownerId === w.id && d.kind === kind) ?? null;
      return { kind, doc };
    });
    return {
      workerId: w.id,
      workerName: `${w.firstName} ${w.lastName}`,
      cells,
    };
  });

  if (filter === "all") return rows;

  return rows.filter((row) => {
    if (filter === "missing") {
      return row.cells.some((c) => c.doc === null || c.doc.status === "missing");
    }
    return row.cells.some(
      (c) =>
        c.doc?.status === "expires-soon" ||
        (c.doc?.expiresAt &&
          daysUntilExpiry(c.doc.expiresAt, Date.now()) <= 30 &&
          c.doc.status === "verified")
    );
  });
}

export function hasExpiredDocumentsInScope(
  persona: ProviderPersona,
  userId: string
): boolean {
  return documentsForScope(persona, userId).some((d) => d.status === "expired");
}

export function firstExpiredDocument(
  persona: ProviderPersona,
  userId: string
): DocumentRecord | null {
  return (
    documentsForScope(persona, userId).find((d) => d.status === "expired") ??
    null
  );
}
