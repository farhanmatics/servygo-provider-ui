/**
 * Availability & schedule mock data layer.
 *
 * Purpose: everything `/schedule/*` reads/writes goes through this module so
 * when the real backend lands it's a one-file swap. Reads are synchronous
 * (plus a `mockDelay` wrapper when the page wants a loading skeleton);
 * writes are synchronous + namespaced sessionStorage persistence so drafts
 * survive soft refreshes within a demo.
 *
 * All times are ISO `HH:mm` (24-hour) for slot bounds and ISO `YYYY-MM-DD`
 * or full ISO timestamps for blackouts / audit events.
 */

import { DEMO_ACCOUNTS } from "@/lib/auth/constants";
import type {
  AvailabilityBlackout,
  AvailabilityRecord,
  AvailabilityWindow,
} from "./types";
import { SEED_TEAM } from "./seeds";
import { uid } from "./delay";

/* ------------------------------------------------------------------------ *
 * Types specific to this module                                            *
 * ------------------------------------------------------------------------ */

export type AvailabilityTemplate = {
  id: string;
  name: string;
  description: string;
  /** A pre-canned weekly window set; consumers merge into their own record. */
  weekly: AvailabilityWindow[];
};

export type AvailabilityChangeField =
  | "weekly"
  | "blackout-added"
  | "blackout-removed"
  | "travel-radius"
  | "auto-accept"
  | "template-applied";

export type AvailabilityChangeEvent = {
  id: string;
  /** The user whose availability changed. */
  subjectId: string;
  subjectName: string;
  /** The user who actually made the change (could be the subject, could be an admin). */
  actorId: string;
  actorName: string;
  field: AvailabilityChangeField;
  summary: string;
  occurredAt: string;
};

/* ------------------------------------------------------------------------ *
 * Session-storage keys                                                     *
 * ------------------------------------------------------------------------ */

const KEY_RECORDS = "servygo.provider.availability.records";
const KEY_HISTORY = "servygo.provider.availability.history";

/* ------------------------------------------------------------------------ *
 * Seeds                                                                    *
 * ------------------------------------------------------------------------ */

const now = Date.now();
const days = (d: number) => 1000 * 60 * 60 * 24 * d;
const iso = (ms: number) => new Date(ms).toISOString();

/** Minimal "Mon-Fri 8-5" block used as the fallback template. */
const STANDARD_WEEKDAY: AvailabilityWindow[] = [
  { weekday: 1, start: "08:00", end: "17:00" },
  { weekday: 2, start: "08:00", end: "17:00" },
  { weekday: 3, start: "08:00", end: "17:00" },
  { weekday: 4, start: "08:00", end: "17:00" },
  { weekday: 5, start: "08:00", end: "17:00" },
];

export const AVAILABILITY_TEMPLATES: AvailabilityTemplate[] = [
  {
    id: "tpl_standard_weekday",
    name: "Weekdays, 8 – 5",
    description: "Classic Mon–Fri day shift. Great starter shape.",
    weekly: STANDARD_WEEKDAY,
  },
  {
    id: "tpl_extended_weekday",
    name: "Extended weekdays",
    description: "Mon–Fri 7 am – 7 pm. More coverage, more offers.",
    weekly: [
      { weekday: 1, start: "07:00", end: "19:00" },
      { weekday: 2, start: "07:00", end: "19:00" },
      { weekday: 3, start: "07:00", end: "19:00" },
      { weekday: 4, start: "07:00", end: "19:00" },
      { weekday: 5, start: "07:00", end: "19:00" },
    ],
  },
  {
    id: "tpl_weekend_focus",
    name: "Weekend focus",
    description: "Sat + Sun 9 – 6, Fri 3 – 8 warm-up.",
    weekly: [
      { weekday: 5, start: "15:00", end: "20:00" },
      { weekday: 6, start: "09:00", end: "18:00" },
      { weekday: 0, start: "09:00", end: "18:00" },
    ],
  },
  {
    id: "tpl_evenings",
    name: "Evenings & weekends",
    description: "Side-hustle-friendly: weeknights + weekend days.",
    weekly: [
      { weekday: 1, start: "17:00", end: "21:00" },
      { weekday: 2, start: "17:00", end: "21:00" },
      { weekday: 3, start: "17:00", end: "21:00" },
      { weekday: 4, start: "17:00", end: "21:00" },
      { weekday: 6, start: "10:00", end: "16:00" },
      { weekday: 0, start: "10:00", end: "16:00" },
    ],
  },
];

/** A per-user seed map. Every demo account + every team worker gets a row. */
const SEED_RECORDS_MAP: Record<string, AvailabilityRecord> = {
  [DEMO_ACCOUNTS.individual.id]: {
    userId: DEMO_ACCOUNTS.individual.id,
    weekly: [
      { weekday: 1, start: "08:00", end: "17:00" },
      { weekday: 2, start: "08:00", end: "17:00" },
      { weekday: 3, start: "08:00", end: "17:00" },
      { weekday: 4, start: "08:00", end: "17:00" },
      { weekday: 5, start: "08:00", end: "14:00" },
      { weekday: 6, start: "10:00", end: "15:00" },
    ],
    blackouts: [
      {
        id: "blk_001",
        startsAt: iso(now + days(10)),
        endsAt: iso(now + days(14)),
        reason: "Family trip",
      },
    ],
    travelRadiusKm: 25,
    autoAccept: false,
  },
  [DEMO_ACCOUNTS.company.id]: {
    userId: DEMO_ACCOUNTS.company.id,
    weekly: [
      { weekday: 1, start: "07:00", end: "19:00" },
      { weekday: 2, start: "07:00", end: "19:00" },
      { weekday: 3, start: "07:00", end: "19:00" },
      { weekday: 4, start: "07:00", end: "19:00" },
      { weekday: 5, start: "07:00", end: "18:00" },
    ],
    blackouts: [],
    travelRadiusKm: 40,
    autoAccept: true,
  },
  usr_prov_wrk_001: {
    userId: "usr_prov_wrk_001",
    weekly: STANDARD_WEEKDAY,
    blackouts: [
      {
        id: "blk_002",
        startsAt: iso(now + days(3)),
        endsAt: iso(now + days(5)),
        reason: "Medical appointment",
      },
    ],
    travelRadiusKm: 20,
    autoAccept: false,
  },
  usr_prov_wrk_002: {
    userId: "usr_prov_wrk_002",
    weekly: [
      { weekday: 2, start: "09:00", end: "17:00" },
      { weekday: 3, start: "09:00", end: "17:00" },
      { weekday: 4, start: "09:00", end: "17:00" },
      { weekday: 5, start: "09:00", end: "17:00" },
      { weekday: 6, start: "10:00", end: "14:00" },
    ],
    blackouts: [],
    travelRadiusKm: 18,
    autoAccept: false,
  },
  usr_prov_wrk_003: {
    userId: "usr_prov_wrk_003",
    weekly: [
      { weekday: 1, start: "07:00", end: "15:00" },
      { weekday: 2, start: "07:00", end: "15:00" },
      { weekday: 3, start: "07:00", end: "15:00" },
    ],
    blackouts: [
      {
        id: "blk_003",
        startsAt: iso(now - days(1)),
        endsAt: iso(now + days(1)),
        reason: "Onboarding delay",
      },
    ],
    travelRadiusKm: 15,
    autoAccept: false,
  },
};

const SEED_HISTORY: AvailabilityChangeEvent[] = [
  {
    id: "ach_001",
    subjectId: DEMO_ACCOUNTS.individual.id,
    subjectName: `${DEMO_ACCOUNTS.individual.firstName} ${DEMO_ACCOUNTS.individual.lastName}`,
    actorId: DEMO_ACCOUNTS.individual.id,
    actorName: `${DEMO_ACCOUNTS.individual.firstName} ${DEMO_ACCOUNTS.individual.lastName}`,
    field: "weekly",
    summary: "Shortened Friday to 08:00 – 14:00",
    occurredAt: iso(now - days(1)),
  },
  {
    id: "ach_002",
    subjectId: DEMO_ACCOUNTS.individual.id,
    subjectName: `${DEMO_ACCOUNTS.individual.firstName} ${DEMO_ACCOUNTS.individual.lastName}`,
    actorId: DEMO_ACCOUNTS.individual.id,
    actorName: `${DEMO_ACCOUNTS.individual.firstName} ${DEMO_ACCOUNTS.individual.lastName}`,
    field: "blackout-added",
    summary: "Added blackout: Family trip (5 days)",
    occurredAt: iso(now - days(4)),
  },
  {
    id: "ach_003",
    subjectId: "usr_prov_wrk_001",
    subjectName: "Marcus Teller",
    actorId: DEMO_ACCOUNTS.company.id,
    actorName: `${DEMO_ACCOUNTS.company.firstName} ${DEMO_ACCOUNTS.company.lastName}`,
    field: "template-applied",
    summary: "Applied template: Weekdays, 8 – 5",
    occurredAt: iso(now - days(2)),
  },
  {
    id: "ach_004",
    subjectId: "usr_prov_wrk_002",
    subjectName: "Amira Kovačević",
    actorId: "usr_prov_wrk_002",
    actorName: "Amira Kovačević",
    field: "auto-accept",
    summary: "Turned auto-accept OFF",
    occurredAt: iso(now - days(3)),
  },
  {
    id: "ach_005",
    subjectId: "usr_prov_wrk_003",
    subjectName: "Jelani Osei",
    actorId: DEMO_ACCOUNTS.company.id,
    actorName: `${DEMO_ACCOUNTS.company.firstName} ${DEMO_ACCOUNTS.company.lastName}`,
    field: "blackout-added",
    summary: "Added blackout: Onboarding delay (2 days)",
    occurredAt: iso(now - days(1.5)),
  },
  {
    id: "ach_006",
    subjectId: DEMO_ACCOUNTS.company.id,
    subjectName: `${DEMO_ACCOUNTS.company.firstName} ${DEMO_ACCOUNTS.company.lastName}`,
    actorId: DEMO_ACCOUNTS.company.id,
    actorName: `${DEMO_ACCOUNTS.company.firstName} ${DEMO_ACCOUNTS.company.lastName}`,
    field: "travel-radius",
    summary: "Updated travel radius to 40 km",
    occurredAt: iso(now - days(6)),
  },
];

/* ------------------------------------------------------------------------ *
 * Persistence helpers                                                      *
 * ------------------------------------------------------------------------ */

type RecordMap = Record<string, AvailabilityRecord>;

function loadRecords(): RecordMap {
  if (typeof window === "undefined") return { ...SEED_RECORDS_MAP };
  try {
    const raw = window.sessionStorage.getItem(KEY_RECORDS);
    if (!raw) return { ...SEED_RECORDS_MAP };
    const parsed = JSON.parse(raw) as RecordMap;
    return { ...SEED_RECORDS_MAP, ...parsed };
  } catch {
    return { ...SEED_RECORDS_MAP };
  }
}

function persistRecords(map: RecordMap) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY_RECORDS, JSON.stringify(map));
  } catch {
    /* ignore quota */
  }
}

function loadHistory(): AvailabilityChangeEvent[] {
  if (typeof window === "undefined") return [...SEED_HISTORY];
  try {
    const raw = window.sessionStorage.getItem(KEY_HISTORY);
    if (!raw) return [...SEED_HISTORY];
    const parsed = JSON.parse(raw) as AvailabilityChangeEvent[];
    return [...SEED_HISTORY, ...parsed];
  } catch {
    return [...SEED_HISTORY];
  }
}

function persistHistoryOverlay(overlay: AvailabilityChangeEvent[]) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY_HISTORY, JSON.stringify(overlay));
  } catch {
    /* ignore */
  }
}

function getHistoryOverlay(): AvailabilityChangeEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(KEY_HISTORY);
    return raw ? (JSON.parse(raw) as AvailabilityChangeEvent[]) : [];
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------------ *
 * Public readers                                                           *
 * ------------------------------------------------------------------------ */

/** Always returns something — if the user has no record yet, we seed an empty one. */
export function getAvailabilityFor(userId: string): AvailabilityRecord {
  const map = loadRecords();
  const existing = map[userId];
  if (existing) return existing;
  return {
    userId,
    weekly: [],
    blackouts: [],
    travelRadiusKm: 20,
    autoAccept: false,
  };
}

/** Roster-style reader used by the org team heatmap. */
export function getTeamAvailability(): Array<{
  userId: string;
  name: string;
  title?: string;
  status: "active" | "invited" | "paused" | "removed";
  record: AvailabilityRecord;
}> {
  return SEED_TEAM.filter((m) => m.role === "worker").map((m) => ({
    userId: m.id,
    name: `${m.firstName} ${m.lastName}`,
    title: m.title,
    status: m.status,
    record: getAvailabilityFor(m.id),
  }));
}

export function listTemplates(): AvailabilityTemplate[] {
  return AVAILABILITY_TEMPLATES;
}

export function getTemplate(id: string): AvailabilityTemplate | undefined {
  return AVAILABILITY_TEMPLATES.find((t) => t.id === id);
}

/** Audit trail. If `subjectId` is omitted, returns the whole log sorted desc. */
export function getAvailabilityHistory(
  subjectId?: string
): AvailabilityChangeEvent[] {
  const all = loadHistory();
  const filtered = subjectId
    ? all.filter((e) => e.subjectId === subjectId)
    : all;
  return [...filtered].sort(
    (a, b) =>
      new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
  );
}

/* ------------------------------------------------------------------------ *
 * Derived totals — used by the weekly editor readout                       *
 * ------------------------------------------------------------------------ */

/** Minutes of availability per weekday, summed across windows. */
export function minutesPerWeekday(
  record: AvailabilityRecord
): Record<number, number> {
  const out: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  for (const w of record.weekly) {
    out[w.weekday] += minutesBetween(w.start, w.end);
  }
  return out;
}

/** Total hours per week shown in the summary rail. */
export function totalWeeklyHours(record: AvailabilityRecord): number {
  const map = minutesPerWeekday(record);
  const total = Object.values(map).reduce((sum, m) => sum + m, 0);
  return Math.round((total / 60) * 10) / 10;
}

export function minutesBetween(start: string, end: string): number {
  const [sH, sM] = start.split(":").map(Number);
  const [eH, eM] = end.split(":").map(Number);
  return Math.max(0, eH * 60 + eM - (sH * 60 + sM));
}

/* ------------------------------------------------------------------------ *
 * Writers                                                                  *
 * ------------------------------------------------------------------------ */

export function saveAvailability(record: AvailabilityRecord): void {
  const map = loadRecords();
  map[record.userId] = {
    ...record,
    weekly: mergeWindows(record.weekly),
  };
  persistRecords(map);
}

export function addBlackout(
  userId: string,
  blackout: Omit<AvailabilityBlackout, "id">
): AvailabilityBlackout {
  const map = loadRecords();
  const current = map[userId] ?? getAvailabilityFor(userId);
  const next: AvailabilityBlackout = { id: uid("blk"), ...blackout };
  map[userId] = {
    ...current,
    blackouts: [...current.blackouts, next].sort(
      (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
    ),
  };
  persistRecords(map);
  return next;
}

export function removeBlackout(userId: string, blackoutId: string): void {
  const map = loadRecords();
  const current = map[userId];
  if (!current) return;
  map[userId] = {
    ...current,
    blackouts: current.blackouts.filter((b) => b.id !== blackoutId),
  };
  persistRecords(map);
}

export function applyTemplate(userId: string, templateId: string): void {
  const template = getTemplate(templateId);
  if (!template) return;
  const map = loadRecords();
  const current = map[userId] ?? getAvailabilityFor(userId);
  map[userId] = { ...current, weekly: [...template.weekly] };
  persistRecords(map);
}

export function logAvailabilityChange(
  event: Omit<AvailabilityChangeEvent, "id" | "occurredAt"> & {
    occurredAt?: string;
  }
): AvailabilityChangeEvent {
  const record: AvailabilityChangeEvent = {
    id: uid("ach"),
    occurredAt: event.occurredAt ?? new Date().toISOString(),
    ...event,
  };
  const overlay = getHistoryOverlay();
  persistHistoryOverlay([record, ...overlay]);
  return record;
}

/**
 * Merge overlapping windows on the same weekday so the stored record stays
 * tidy. Trusted to run before persistence only.
 */
export function mergeWindows(windows: AvailabilityWindow[]): AvailabilityWindow[] {
  const byDay: Record<number, AvailabilityWindow[]> = {};
  for (const w of windows) {
    (byDay[w.weekday] ??= []).push(w);
  }
  const result: AvailabilityWindow[] = [];
  for (const day of Object.keys(byDay)) {
    const wd = Number(day) as AvailabilityWindow["weekday"];
    const sorted = byDay[wd].sort((a, b) => a.start.localeCompare(b.start));
    for (const w of sorted) {
      const last = result[result.length - 1];
      if (last && last.weekday === wd && last.end >= w.start) {
        last.end = last.end > w.end ? last.end : w.end;
      } else {
        result.push({ ...w });
      }
    }
  }
  return result;
}

/* ------------------------------------------------------------------------ *
 * Formatting helpers                                                        *
 * ------------------------------------------------------------------------ */

export const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
export const WEEKDAY_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString([], {
    hour: "numeric",
    minute: m === 0 ? undefined : "2-digit",
    hour12: true,
  });
}

export function formatDateRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const sameDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate();
  const sameYear = start.getFullYear() === end.getFullYear();
  if (sameDay) {
    return start.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  return `${start.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: sameYear ? undefined : "numeric",
  })} – ${end.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}
