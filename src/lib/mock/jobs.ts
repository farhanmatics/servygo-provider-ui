/**
 * Jobs & bidding mock data layer.
 *
 * Purpose: every `/jobs/*`, `/market`, and dashboard surface reads and
 * writes job/bid state through this module. Reads are synchronous;
 * mutations persist to `sessionStorage` so a reload (within a demo)
 * keeps state. Real API swap is a one-file change.
 *
 * Design notes:
 * - SEED_JOBS from `seeds.ts` is considered the *baseline*; mutations
 *   produce overlays stored in sessionStorage that we merge back in on
 *   every read. We never mutate the baseline array in-place.
 * - Bids work the same way — `SEED_BIDS` + a session-storage overlay.
 * - A reassignment log is maintained entirely in the overlay (no seed
 *   entries for jobs that have never been reassigned).
 */

import type { ProviderPersona } from "@/lib/auth/types";
import type {
  Job,
  JobBid,
  JobCancellationReason,
  JobPhoto,
  JobPhotoKind,
  JobStatus,
} from "./types";
import { SEED_BIDS, SEED_JOBS, SASK_LOCATION } from "./seeds";
import { uid } from "./delay";

/* ------------------------------------------------------------------ *
 * Extra types                                                         *
 * ------------------------------------------------------------------ */

export type JobRejectReason =
  | "schedule-conflict"
  | "out-of-area"
  | "price-too-low"
  | "outside-skillset"
  | "other";

export type ReassignmentEntry = {
  id: string;
  jobId: string;
  fromAssigneeId: string | null;
  toAssigneeId: string;
  fromAssigneeName: string | null;
  toAssigneeName: string;
  actorId: string;
  actorName: string;
  reason?: string;
  occurredAt: string;
};

/* ------------------------------------------------------------------ *
 * Session-storage keys                                                *
 * ------------------------------------------------------------------ */

const KEY_JOB_OVERLAY = "servygo.provider.jobs.overlay";
const KEY_BID_OVERLAY = "servygo.provider.bids.overlay";
const KEY_REASSIGN = "servygo.provider.jobs.reassignments";
const KEY_ROUTE_ORDER = "servygo.provider.jobs.route-order";

/* ------------------------------------------------------------------ *
 * Seed expansion — richer coverage per status/tab                     *
 * ------------------------------------------------------------------ */

const now = Date.now();
const hours = (h: number) => 1000 * 60 * 60 * h;
const days = (d: number) => hours(24 * d);
const iso = (ms: number) => new Date(ms).toISOString();

/** Extra jobs that light up the less-populated tabs. Merged into SEED_JOBS. */
const EXTRA_SEED_JOBS: Job[] = [
  {
    id: "job_007",
    title: "Move-out cleaning (furnished 1-bed)",
    category: "cleaning",
    status: "bidding",
    pricingMode: "quote",
    budget: 0,
    currency: "CAD",
    description:
      "Landlord inspection Sat AM. Needs stove + oven deep clean, bath regrout touch-up if time permits. Tenant will remove all furniture Friday eve.",
    location: {
      ...SASK_LOCATION,
      id: "loc_008",
      label: "Downtown loft",
      addressLine: "210 4th Ave N",
    },
    customer: {
      id: "cust_007",
      firstName: "Noor",
      lastName: "Singh",
      phoneMasked: "(306) •••-••14",
      ratingAverage: 4.8,
      ratingCount: 6,
    },
    scheduledFor: iso(now + days(2) + hours(2)),
    estimatedDurationMin: 180,
    photos: [],
    postedAt: iso(now - hours(4)),
    bidDeadline: iso(now + hours(16)),
  },
  {
    id: "job_008",
    title: "Rear deck power-wash + re-stain",
    category: "handyman",
    status: "open",
    pricingMode: "fixed",
    budget: 380,
    currency: "CAD",
    description:
      "10×14 cedar deck, 2 years since last stain. Supplies on site. Customer okay with 2 visits (wash + return to stain) if weather demands.",
    location: {
      ...SASK_LOCATION,
      id: "loc_009",
      label: "Erindale home",
      addressLine: "615 Lenore Dr",
    },
    customer: {
      id: "cust_008",
      firstName: "Ethan",
      lastName: "Clarke",
      phoneMasked: "(306) •••-••91",
      ratingAverage: 4.6,
      ratingCount: 22,
    },
    scheduledFor: iso(now + days(4)),
    estimatedDurationMin: 240,
    photos: [],
    postedAt: iso(now - hours(3)),
    bidDeadline: iso(now + hours(32)),
  },
  {
    id: "job_009",
    title: "Bi-weekly house clean — starting Thursday",
    category: "cleaning",
    status: "scheduled",
    pricingMode: "fixed",
    budget: 140,
    currency: "CAD",
    description:
      "Recurring job; start this Thursday, repeat every 2 weeks. Focus on hardwood floors + kitchen.",
    location: {
      ...SASK_LOCATION,
      id: "loc_010",
      label: "College Park bungalow",
      addressLine: "22 Acadia Dr",
    },
    customer: {
      id: "cust_009",
      firstName: "Serena",
      lastName: "Ayotte",
      phoneMasked: "(306) •••-••45",
      ratingAverage: 5.0,
      ratingCount: 3,
    },
    scheduledFor: iso(now + days(3)),
    estimatedDurationMin: 120,
    photos: [],
    postedAt: iso(now - days(1)),
    assignedTo: "usr_prov_wrk_002",
  },
  {
    id: "job_010",
    title: "Snow removal — driveway + walkway",
    category: "lawn",
    status: "enroute",
    pricingMode: "fixed",
    budget: 55,
    currency: "CAD",
    description:
      "Light snow overnight. Need done before 9 am so homeowner can pull out. Key under mat if needed.",
    location: {
      ...SASK_LOCATION,
      id: "loc_011",
      label: "Confederation row-home",
      addressLine: "88 Laurier Dr",
    },
    customer: {
      id: "cust_010",
      firstName: "Tom",
      lastName: "Wójcik",
      phoneMasked: "(306) •••-••33",
      ratingAverage: 4.7,
      ratingCount: 44,
    },
    scheduledFor: iso(now + hours(1)),
    estimatedDurationMin: 40,
    photos: [],
    postedAt: iso(now - hours(8)),
    assignedTo: "usr_prov_wrk_001",
  },
  {
    id: "job_011",
    title: "Garage clear-out + haul",
    category: "hauling",
    status: "cancelled",
    pricingMode: "hourly",
    budget: 75,
    currency: "CAD",
    description:
      "Customer cancelled 3 hours before start — moving truck pushed.",
    location: {
      ...SASK_LOCATION,
      id: "loc_012",
      label: "Silverwood",
      addressLine: "1802 Pearson Pl",
    },
    customer: {
      id: "cust_011",
      firstName: "Kim",
      lastName: "Verhoeven",
      phoneMasked: "(306) •••-••02",
      ratingAverage: 4.5,
      ratingCount: 11,
    },
    scheduledFor: iso(now - days(1)),
    estimatedDurationMin: 180,
    photos: [],
    postedAt: iso(now - days(3)),
    assignedTo: "usr_prov_ind_001",
  },
  {
    id: "job_012",
    title: "Weekly mow — front + back",
    category: "lawn",
    status: "completed",
    pricingMode: "fixed",
    budget: 70,
    currency: "CAD",
    description: "Standard mow + trim. Customer tipped well last time.",
    location: {
      ...SASK_LOCATION,
      id: "loc_013",
      label: "Forest Grove semi",
      addressLine: "411 Dalgliesh Cres",
    },
    customer: {
      id: "cust_012",
      firstName: "Naima",
      lastName: "Ikeda",
      phoneMasked: "(306) •••-••67",
      ratingAverage: 4.9,
      ratingCount: 17,
    },
    scheduledFor: iso(now - days(4)),
    estimatedDurationMin: 50,
    photos: [],
    postedAt: iso(now - days(5)),
    assignedTo: "usr_prov_wrk_001",
    startedAt: iso(now - days(4)),
    completedAt: iso(now - days(4) + hours(0.8)),
  },
  {
    id: "job_013",
    title: "Office end-of-tenancy clean",
    category: "cleaning",
    status: "inProgress",
    pricingMode: "hourly",
    budget: 55,
    currency: "CAD",
    description:
      "Two-room office. Focus on windows, desk wipe-down, kitchenette. Tenant left some boxes in the hall — leave them.",
    location: {
      ...SASK_LOCATION,
      id: "loc_014",
      label: "22nd Street suite",
      addressLine: "320 22nd St W, Suite 204",
      lat: 52.1254,
      lng: -106.6721,
    },
    customer: {
      id: "cust_013",
      firstName: "Jordan",
      lastName: "Farrow",
      phoneMasked: "(306) •••-••88",
      ratingAverage: 4.7,
      ratingCount: 9,
    },
    scheduledFor: iso(now - hours(0.75)),
    estimatedDurationMin: 150,
    photos: [],
    postedAt: iso(now - days(2)),
    assignedTo: "usr_prov_wrk_001",
    startedAt: iso(now - hours(1.2)),
    arrivedAt: iso(now - hours(0.75)),
    workStartedAt: iso(now - hours(0.6)),
  },
  {
    id: "job_014",
    title: "Drain repair — kitchen sink",
    category: "handyman",
    status: "awaitingConfirm",
    pricingMode: "fixed",
    budget: 185,
    currency: "CAD",
    description:
      "Slow drain fixed — removed a hairball trap from the P-trap and re-sealed. Customer was on site.",
    location: {
      ...SASK_LOCATION,
      id: "loc_015",
      label: "Sutherland bungalow",
      addressLine: "118 Central Ave",
      lat: 52.1402,
      lng: -106.6121,
    },
    customer: {
      id: "cust_014",
      firstName: "Rafa",
      lastName: "Oduya",
      phoneMasked: "(306) •••-••12",
      ratingAverage: 4.8,
      ratingCount: 23,
    },
    scheduledFor: iso(now - hours(4)),
    estimatedDurationMin: 60,
    photos: [],
    postedAt: iso(now - days(1)),
    assignedTo: "usr_prov_wrk_001",
    startedAt: iso(now - hours(4)),
    arrivedAt: iso(now - hours(3.8)),
    workStartedAt: iso(now - hours(3.6)),
    awaitingConfirmAt: iso(now - hours(2)),
    autoConfirmAt: iso(now + hours(22)),
    completionNotes:
      "Clog was from long hair wrapped around the trap arm. Replaced the rubber gasket while I was in there.",
  },
  {
    id: "job_015",
    title: "Evening mow + hedge trim",
    category: "lawn",
    status: "scheduled",
    pricingMode: "fixed",
    budget: 95,
    currency: "CAD",
    description: "Front + side, hedge along the driveway. Gate code 4411.",
    location: {
      ...SASK_LOCATION,
      id: "loc_016",
      label: "Stonebridge townhouse",
      addressLine: "515 McKercher Dr",
      lat: 52.1045,
      lng: -106.6045,
    },
    customer: {
      id: "cust_015",
      firstName: "Priya",
      lastName: "Kaur",
      phoneMasked: "(306) •••-••55",
      ratingAverage: 4.6,
      ratingCount: 18,
    },
    scheduledFor: iso(now + hours(5)),
    estimatedDurationMin: 55,
    photos: [],
    postedAt: iso(now - days(2)),
    assignedTo: "usr_prov_wrk_001",
  },
];

const EXTRA_SEED_BIDS: JobBid[] = [
  {
    id: "bid_003",
    jobId: "job_008",
    providerId: "usr_prov_ind_001",
    amount: 355,
    message:
      "Two-day visit (wash Fri eve, stain Sat AM) with contingency day Sunday.",
    submittedAt: iso(now - hours(2)),
    status: "pending",
  },
  {
    id: "bid_004",
    jobId: "job_007",
    providerId: "usr_prov_ind_001",
    amount: 240,
    submittedAt: iso(now - hours(3)),
    status: "pending",
  },
  {
    id: "bid_005",
    jobId: "job_004",
    providerId: "usr_prov_ind_001",
    amount: 90,
    message: "Happy to start earlier if the dolly's ready.",
    submittedAt: iso(now - days(1.2)),
    status: "accepted",
  },
];

/* ------------------------------------------------------------------ *
 * Overlay plumbing                                                    *
 * ------------------------------------------------------------------ */

type JobOverlay = Record<string, Partial<Job> & { id: string }>;
type BidOverlay = { upserts: JobBid[] };

function readJobOverlay(): JobOverlay {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(KEY_JOB_OVERLAY);
    return raw ? (JSON.parse(raw) as JobOverlay) : {};
  } catch {
    return {};
  }
}

function writeJobOverlay(next: JobOverlay) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY_JOB_OVERLAY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

function readBidOverlay(): BidOverlay {
  if (typeof window === "undefined") return { upserts: [] };
  try {
    const raw = window.sessionStorage.getItem(KEY_BID_OVERLAY);
    return raw ? (JSON.parse(raw) as BidOverlay) : { upserts: [] };
  } catch {
    return { upserts: [] };
  }
}

function writeBidOverlay(next: BidOverlay) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY_BID_OVERLAY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

function readReassignLog(): ReassignmentEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(KEY_REASSIGN);
    return raw ? (JSON.parse(raw) as ReassignmentEntry[]) : [];
  } catch {
    return [];
  }
}

function writeReassignLog(next: ReassignmentEntry[]) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY_REASSIGN, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------------ *
 * Readers                                                             *
 * ------------------------------------------------------------------ */

/** Full job set: seed (core + extras) × overlay. Always current. */
export function allJobs(): Job[] {
  const overlay = readJobOverlay();
  const base = [...SEED_JOBS, ...EXTRA_SEED_JOBS];
  return base.map((j) => {
    const patch = overlay[j.id];
    return patch ? { ...j, ...patch } : j;
  });
}

export function findJobById(id: string): Job | undefined {
  return allJobs().find((j) => j.id === id);
}

export function allBids(): JobBid[] {
  const overlay = readBidOverlay();
  const base = [...SEED_BIDS, ...EXTRA_SEED_BIDS];
  const map = new Map<string, JobBid>();
  for (const b of base) map.set(b.id, b);
  for (const b of overlay.upserts) map.set(b.id, b);
  return Array.from(map.values());
}

export function bidsForJob(jobId: string): JobBid[] {
  return allBids().filter((b) => b.jobId === jobId);
}

export function bidsByProvider(providerId: string): JobBid[] {
  return allBids().filter((b) => b.providerId === providerId);
}

/**
 * Scope jobs to what a given persona should see on `/jobs`.
 * - Company admins: everything in their portfolio (all assigned + all
 *   offered-to-org jobs).
 * - Individuals: jobs they're on (assigned) + all open market jobs +
 *   jobs they've bid on + direct offers.
 * - Workers: only jobs assigned to them.
 */
export function jobsForPersona(
  persona: ProviderPersona,
  userId: string
): Job[] {
  const all = allJobs();
  if (persona === "company") return all;
  if (persona === "worker") return all.filter((j) => j.assignedTo === userId);

  // individual pro — assigned, bid-on, offered (by name), open market
  const bidJobIds = new Set(
    bidsByProvider(userId).map((b) => b.jobId)
  );
  return all.filter(
    (j) =>
      j.assignedTo === userId ||
      j.status === "offered" ||
      j.status === "open" ||
      bidJobIds.has(j.id)
  );
}

/**
 * Open-market jobs surfaced on `/market` — customers are still accepting
 * bids (`open`) or the window is live with bids in flight (`bidding`).
 * Sorted by soonest `bidDeadline`, then posted time.
 */
export function marketJobsForPersona(
  persona: ProviderPersona,
  userId: string
): Job[] {
  const scoped = jobsForPersona(persona, userId);
  return scoped
    .filter((j) => j.status === "open" || j.status === "bidding")
    .sort((a, b) => {
      const ta = a.bidDeadline
        ? new Date(a.bidDeadline).getTime()
        : Number.MAX_SAFE_INTEGER;
      const tb = b.bidDeadline
        ? new Date(b.bidDeadline).getTime()
        : Number.MAX_SAFE_INTEGER;
      if (ta !== tb) return ta - tb;
      return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
    });
}

function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const s1 = Math.sin(dLat / 2) ** 2;
  const s2 =
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s1 + s2)));
}

/** Straight-line km from the Saskatoon anchor used across mock seeds. */
export function distanceKmFromAnchor(job: Job): number {
  return haversineKm(
    SASK_LOCATION.lat,
    SASK_LOCATION.lng,
    job.location.lat,
    job.location.lng
  );
}

/* ------------------------------------------------------------------ *
 * Tab taxonomy                                                        *
 * ------------------------------------------------------------------ */

export type JobTabId =
  | "available"
  | "offered"
  | "upcoming"
  | "in-progress"
  | "completed"
  | "cancelled"
  | "bids";

export type JobTab = {
  id: JobTabId;
  label: string;
  /** Capabilities required to *see* the tab. Missing = visible to all. */
  capability?: "jobs.browseMarket" | "jobs.bid" | "jobs.assignToWorker";
};

export const JOB_TABS: JobTab[] = [
  { id: "available", label: "Available", capability: "jobs.browseMarket" },
  { id: "offered", label: "Offers" },
  { id: "upcoming", label: "Upcoming" },
  { id: "in-progress", label: "In progress" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
  { id: "bids", label: "My bids", capability: "jobs.bid" },
];

export function filterJobsByTab(
  jobs: Job[],
  tab: JobTabId,
  userId?: string
): Job[] {
  switch (tab) {
    case "available":
      return jobs.filter((j) => j.status === "open");
    case "offered":
      return jobs.filter((j) => j.status === "offered");
    case "upcoming":
      return jobs.filter(
        (j) => j.status === "scheduled" || j.status === "bidding"
      );
    case "in-progress":
      return jobs.filter(
        (j) =>
          j.status === "enroute" ||
          j.status === "arrived" ||
          j.status === "inProgress" ||
          j.status === "paused" ||
          j.status === "awaitingConfirm"
      );
    case "completed":
      return jobs.filter((j) => j.status === "completed");
    case "cancelled":
      return jobs.filter(
        (j) => j.status === "cancelled" || j.status === "disputed"
      );
    case "bids": {
      if (!userId) return [];
      const bidIds = new Set(bidsByProvider(userId).map((b) => b.jobId));
      return jobs.filter((j) => bidIds.has(j.id));
    }
  }
}

/* ------------------------------------------------------------------ *
 * Writers — job state                                                 *
 * ------------------------------------------------------------------ */

function patchJob(jobId: string, patch: Partial<Job>): Job | undefined {
  const overlay = readJobOverlay();
  const prev = overlay[jobId] ?? { id: jobId };
  overlay[jobId] = { ...prev, ...patch, id: jobId };
  writeJobOverlay(overlay);
  return findJobById(jobId);
}

export function acceptOffer(jobId: string, assigneeId: string): Job | undefined {
  return patchJob(jobId, {
    status: "scheduled",
    assignedTo: assigneeId,
  });
}

export function rejectOffer(
  jobId: string,
  // Accepted for API parity with a future real implementation; the mock
  // layer just flips the status so the job falls out of the offer tab.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  reason: JobRejectReason,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  note?: string
): Job | undefined {
  return patchJob(jobId, {
    status: "cancelled",
  });
}

export function markEnroute(jobId: string): Job | undefined {
  return patchJob(jobId, {
    status: "enroute",
    startedAt: new Date().toISOString(),
  });
}

export function markArrived(jobId: string): Job | undefined {
  return patchJob(jobId, {
    status: "arrived",
    arrivedAt: new Date().toISOString(),
  });
}

export function markInProgress(jobId: string): Job | undefined {
  const job = findJobById(jobId);
  return patchJob(jobId, {
    status: "inProgress",
    // If we're starting work and never recorded a start, stamp it now.
    workStartedAt: job?.workStartedAt ?? new Date().toISOString(),
    arrivedAt: job?.arrivedAt ?? new Date().toISOString(),
    pausedAt: undefined,
  });
}

export function pauseJob(jobId: string): Job | undefined {
  return patchJob(jobId, {
    status: "paused",
    pausedAt: new Date().toISOString(),
  });
}

export function resumeJob(jobId: string): Job | undefined {
  const job = findJobById(jobId);
  if (!job) return undefined;
  let nextPausedMs = job.pausedMs ?? 0;
  if (job.pausedAt) {
    nextPausedMs += Date.now() - new Date(job.pausedAt).getTime();
  }
  return patchJob(jobId, {
    status: "inProgress",
    pausedAt: undefined,
    pausedMs: nextPausedMs,
  });
}

/**
 * FR-5.1 / FR-7.8 — user has finished work and we're waiting for the
 * customer to confirm. Auto-confirms after 24h (mocked).
 */
export function markAwaitingConfirm(
  jobId: string,
  completionNotes?: string
): Job | undefined {
  const nowIso = new Date().toISOString();
  const autoConfirmAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  return patchJob(jobId, {
    status: "awaitingConfirm",
    awaitingConfirmAt: nowIso,
    autoConfirmAt,
    completionNotes: completionNotes ?? undefined,
    pausedAt: undefined,
  });
}

/** Customer confirms (FR-5.2) → job fully completed. */
export function customerConfirm(jobId: string): Job | undefined {
  return patchJob(jobId, {
    status: "completed",
    completedAt: new Date().toISOString(),
  });
}

/** Back-compat helper — same semantics as the old one-shot completion. */
export function markCompleted(jobId: string): Job | undefined {
  return patchJob(jobId, {
    status: "completed",
    completedAt: new Date().toISOString(),
  });
}

export function cancelJob(jobId: string): Job | undefined {
  return patchJob(jobId, { status: "cancelled" });
}

/**
 * FR-3.11 — cancellation with reason + policy-aware penalty preview.
 * Stores the reason/note/penalty on the job so the history/detail surfaces
 * can explain what happened.
 */
export function cancelJobWithReason(
  jobId: string,
  reason: JobCancellationReason,
  note?: string,
  penalty?: number
): Job | undefined {
  return patchJob(jobId, {
    status: "cancelled",
    cancelledAt: new Date().toISOString(),
    cancellationReason: reason,
    cancellationNote: note,
    cancellationPenalty: penalty,
  });
}

/* ------------------------------------------------------------------ *
 * Writers — evidence photos + completion notes                         *
 * ------------------------------------------------------------------ */

export function saveJobPhotos(
  jobId: string,
  kind: JobPhotoKind,
  photos: JobPhoto[]
): Job | undefined {
  return patchJob(
    jobId,
    kind === "before"
      ? { beforePhotos: photos }
      : { afterPhotos: photos }
  );
}

export function saveCompletionNotes(
  jobId: string,
  notes: string
): Job | undefined {
  return patchJob(jobId, { completionNotes: notes });
}

export function jobPhotos(job: Job, kind: JobPhotoKind): JobPhoto[] {
  return kind === "before" ? job.beforePhotos ?? [] : job.afterPhotos ?? [];
}

/* ------------------------------------------------------------------ *
 * Writers — bids                                                      *
 * ------------------------------------------------------------------ */

export function placeBid(
  jobId: string,
  providerId: string,
  amount: number,
  message?: string
): JobBid {
  const overlay = readBidOverlay();
  const bid: JobBid = {
    id: uid("bid"),
    jobId,
    providerId,
    amount,
    message,
    submittedAt: new Date().toISOString(),
    status: "pending",
  };
  overlay.upserts = [...overlay.upserts, bid];
  writeBidOverlay(overlay);
  // Flip the host job into "bidding" from "open" so the UI reflects state.
  const job = findJobById(jobId);
  if (job && job.status === "open") {
    patchJob(jobId, { status: "bidding" });
  }
  return bid;
}

export function modifyBid(
  bidId: string,
  patch: Pick<JobBid, "amount" | "message">
): JobBid | undefined {
  const overlay = readBidOverlay();
  const existing = allBids().find((b) => b.id === bidId);
  if (!existing) return undefined;
  const next: JobBid = { ...existing, ...patch };
  const idx = overlay.upserts.findIndex((b) => b.id === bidId);
  if (idx >= 0) overlay.upserts[idx] = next;
  else overlay.upserts.push(next);
  writeBidOverlay(overlay);
  return next;
}

export function withdrawBid(bidId: string): JobBid | undefined {
  const overlay = readBidOverlay();
  const existing = allBids().find((b) => b.id === bidId);
  if (!existing) return undefined;
  const next: JobBid = { ...existing, status: "withdrawn" };
  const idx = overlay.upserts.findIndex((b) => b.id === bidId);
  if (idx >= 0) overlay.upserts[idx] = next;
  else overlay.upserts.push(next);
  writeBidOverlay(overlay);
  return next;
}

/* ------------------------------------------------------------------ *
 * Writers — assignment + reassignment                                 *
 * ------------------------------------------------------------------ */

export function assignJobToWorker(
  jobId: string,
  toAssigneeId: string,
  toAssigneeName: string,
  actorId: string,
  actorName: string,
  reason?: string
): Job | undefined {
  const job = findJobById(jobId);
  if (!job) return undefined;
  const fromId = job.assignedTo ?? null;
  const fromName = fromId
    ? // Prefer the caller-supplied name if we don't know; otherwise null.
      nameForUserId(fromId)
    : null;

  const entry: ReassignmentEntry = {
    id: uid("rea"),
    jobId,
    fromAssigneeId: fromId,
    toAssigneeId,
    fromAssigneeName: fromName,
    toAssigneeName,
    actorId,
    actorName,
    reason,
    occurredAt: new Date().toISOString(),
  };
  const log = readReassignLog();
  writeReassignLog([entry, ...log]);

  return patchJob(jobId, {
    assignedTo: toAssigneeId,
    status:
      job.status === "open" || job.status === "offered"
        ? "scheduled"
        : job.status,
  });
}

export function reassignmentsForJob(jobId: string): ReassignmentEntry[] {
  return readReassignLog().filter((e) => e.jobId === jobId);
}

/* ------------------------------------------------------------------ *
 * Matching helper — ranks workers for an "assign to" picker           *
 * ------------------------------------------------------------------ */

export type WorkerMatch = {
  userId: string;
  name: string;
  title?: string;
  /** Heuristic score 0–100. */
  score: number;
  reasons: string[];
  conflicts: string[];
};

/**
 * Cheap synthetic "matcher" so the Assign page has something useful to
 * render. Real matching will live server-side (FR-4.1).
 */
export function rankWorkersForJob(
  job: Job,
  workers: Array<{ id: string; name: string; title?: string; rating?: number }>
): WorkerMatch[] {
  return workers.map((w) => {
    let score = 60;
    const reasons: string[] = [];
    const conflicts: string[] = [];
    if ((w.rating ?? 0) >= 4.8) {
      score += 15;
      reasons.push("Top-rated (≥ 4.8★)");
    } else if ((w.rating ?? 0) >= 4.5) {
      score += 8;
      reasons.push("Well-rated (≥ 4.5★)");
    }
    if (w.title?.toLowerCase().includes(job.category)) {
      score += 20;
      reasons.push(`Specialises in ${job.category}`);
    }
    // Deterministic but varied "distance" per pairing
    const distanceKm =
      5 +
      Math.abs(
        hashCode(job.id + w.id) % 25
      );
    if (distanceKm <= 12) {
      score += 10;
      reasons.push(`Close by (${distanceKm} km)`);
    } else if (distanceKm <= 20) {
      reasons.push(`Within reach (${distanceKm} km)`);
    } else {
      score -= 10;
      conflicts.push(`Further away (${distanceKm} km)`);
    }
    if (((hashCode(job.scheduledFor + w.id) % 10) + 10) % 10 === 0) {
      score -= 20;
      conflicts.push("Schedule conflict at that time");
    }
    return {
      userId: w.id,
      name: w.name,
      title: w.title,
      score: Math.max(0, Math.min(100, score)),
      reasons,
      conflicts,
    };
  });
}

/* ------------------------------------------------------------------ *
 * Formatting helpers                                                  *
 * ------------------------------------------------------------------ */

export function statusTone(
  status: JobStatus
): "forest" | "gold" | "leaf" | "sand" | "info" | "success" | "warning" | "danger" {
  switch (status) {
    case "open":
    case "bidding":
      return "info";
    case "offered":
      return "gold";
    case "scheduled":
      return "forest";
    case "enroute":
    case "arrived":
    case "inProgress":
      return "leaf";
    case "paused":
      return "warning";
    case "awaitingConfirm":
      return "gold";
    case "completed":
      return "success";
    case "cancelled":
      return "sand";
    case "disputed":
      return "danger";
  }
}

export function statusLabel(status: JobStatus): string {
  switch (status) {
    case "open":
      return "Open market";
    case "bidding":
      return "Bidding";
    case "offered":
      return "Direct offer";
    case "scheduled":
      return "Scheduled";
    case "enroute":
      return "En route";
    case "arrived":
      return "Arrived";
    case "inProgress":
      return "In progress";
    case "paused":
      return "Paused";
    case "awaitingConfirm":
      return "Awaiting confirmation";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    case "disputed":
      return "Disputed";
  }
}

export function bidStatusTone(
  status: JobBid["status"]
): "gold" | "success" | "danger" | "sand" {
  switch (status) {
    case "pending":
      return "gold";
    case "accepted":
      return "success";
    case "rejected":
      return "danger";
    case "withdrawn":
      return "sand";
  }
}

export function formatCurrency(
  amount: number,
  currency: string = "CAD"
): string {
  try {
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `$${Math.round(amount).toLocaleString()}`;
  }
}

export const REJECT_REASONS: Array<{
  value: JobRejectReason;
  label: string;
  hint?: string;
}> = [
  { value: "schedule-conflict", label: "Schedule conflict" },
  { value: "out-of-area", label: "Outside my service area" },
  { value: "price-too-low", label: "Price is too low" },
  { value: "outside-skillset", label: "Outside my skillset" },
  { value: "other", label: "Other", hint: "Free-text reason below." },
];

export const CANCEL_REASONS: Array<{
  value: JobCancellationReason;
  label: string;
  hint?: string;
}> = [
  {
    value: "customer-unreachable",
    label: "Customer unreachable",
    hint: "No answer after multiple attempts.",
  },
  {
    value: "site-unsafe",
    label: "Site unsafe",
    hint: "Hazard or access issue at the property.",
  },
  {
    value: "scope-mismatch",
    label: "Scope doesn't match",
    hint: "Work needed is materially different from the brief.",
  },
  {
    value: "equipment-failure",
    label: "Equipment failure",
  },
  {
    value: "personal-emergency",
    label: "Personal emergency",
  },
  { value: "other", label: "Other", hint: "Tell us what happened." },
];

/* ------------------------------------------------------------------ *
 * Job execution state machine (FR-5.1, FR-7)                           *
 * ------------------------------------------------------------------ */

export type JobExecutionStep = {
  id:
    | "scheduled"
    | "enroute"
    | "arrived"
    | "inProgress"
    | "awaitingConfirm"
    | "completed";
  label: string;
  description: string;
};

export const EXECUTION_STEPS: JobExecutionStep[] = [
  {
    id: "scheduled",
    label: "Scheduled",
    description: "Locked in. Confirm travel time and supplies.",
  },
  {
    id: "enroute",
    label: "En route",
    description: "On the way. Location sharing active (FR-7.1).",
  },
  {
    id: "arrived",
    label: "Arrived",
    description: "On-site. Check in and capture before photos.",
  },
  {
    id: "inProgress",
    label: "In progress",
    description: "Work timer running. Location shared until complete.",
  },
  {
    id: "awaitingConfirm",
    label: "Awaiting confirm",
    description: "Customer reviews — auto-confirms in 24h (FR-5.2).",
  },
  {
    id: "completed",
    label: "Completed",
    description: "Wrapped. Earnings clear per payout policy (FR-8).",
  },
];

/** Map any job status onto the closest execution-machine step index. */
export function executionStepIndex(status: JobStatus): number {
  switch (status) {
    case "scheduled":
      return 0;
    case "enroute":
      return 1;
    case "arrived":
      return 2;
    case "inProgress":
    case "paused":
      return 3;
    case "awaitingConfirm":
      return 4;
    case "completed":
      return 5;
    default:
      return -1;
  }
}

/** FR-7.1 / FR-7.11 — location sharing is only active for travel + on-site work. */
export function isTrackingActive(status: JobStatus): boolean {
  return status === "enroute" || status === "inProgress";
}

export function isExecutionActive(status: JobStatus): boolean {
  return (
    status === "scheduled" ||
    status === "enroute" ||
    status === "arrived" ||
    status === "inProgress" ||
    status === "paused"
  );
}

/**
 * Compute elapsed work time in milliseconds. If currently paused, the
 * pause interval is subtracted so the timer freezes cleanly.
 */
export function workElapsedMs(job: Job, nowMs: number = Date.now()): number {
  const start = job.workStartedAt ? new Date(job.workStartedAt).getTime() : null;
  if (!start) return 0;
  let elapsed = nowMs - start;
  if (job.pausedMs) elapsed -= job.pausedMs;
  if (job.pausedAt) {
    elapsed -= nowMs - new Date(job.pausedAt).getTime();
  }
  return Math.max(0, elapsed);
}

/* ------------------------------------------------------------------ *
 * Cancellation policy (FR-3.11)                                        *
 * ------------------------------------------------------------------ */

export type CancellationPolicyTier = {
  threshold: "> 24h" | "2–24h" | "< 2h" | "post-start";
  penaltyPct: number;
  description: string;
};

export function cancellationPolicyTier(job: Job, nowMs: number = Date.now()): CancellationPolicyTier {
  const scheduled = new Date(job.scheduledFor).getTime();
  const hoursUntil = (scheduled - nowMs) / (1000 * 60 * 60);
  // If the job is already in-flight, the heaviest penalty kicks in.
  if (job.status === "enroute" || job.status === "arrived" || job.status === "inProgress" || job.status === "paused") {
    return {
      threshold: "post-start",
      penaltyPct: 40,
      description:
        "Cancelling after work has begun counts as a missed job and is the steepest penalty.",
    };
  }
  if (hoursUntil >= 24) {
    return {
      threshold: "> 24h",
      penaltyPct: 0,
      description: "No penalty when cancelled more than 24 hours ahead.",
    };
  }
  if (hoursUntil >= 2) {
    return {
      threshold: "2–24h",
      penaltyPct: 10,
      description:
        "A 10% service penalty applies between 2 and 24 hours before the scheduled start.",
    };
  }
  return {
    threshold: "< 2h",
    penaltyPct: 25,
    description:
      "Last-minute cancellations (< 2h) carry a 25% penalty and a reliability hit.",
  };
}

export function cancellationPenaltyAmount(job: Job, tier: CancellationPolicyTier): number {
  if (job.pricingMode === "quote") return 0;
  return Math.round(job.budget * (tier.penaltyPct / 100));
}

/* ------------------------------------------------------------------ *
 * Route planning for today (FR-13)                                     *
 * ------------------------------------------------------------------ */

/** Jobs that should appear in a user's "today" plan. */
export function jobsForDay(userId: string, dayMs: number = Date.now()): Job[] {
  const dayStart = new Date(dayMs);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

  return allJobs().filter((j) => {
    if (j.assignedTo !== userId) return false;
    const when = new Date(j.scheduledFor).getTime();
    if (when < dayStart.getTime() || when >= dayEnd.getTime()) return false;
    return (
      j.status === "scheduled" ||
      j.status === "enroute" ||
      j.status === "arrived" ||
      j.status === "inProgress" ||
      j.status === "paused" ||
      j.status === "awaitingConfirm"
    );
  });
}

type RouteOrderMap = Record<string, string[]>;

function readRouteOrder(): RouteOrderMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(KEY_ROUTE_ORDER);
    return raw ? (JSON.parse(raw) as RouteOrderMap) : {};
  } catch {
    return {};
  }
}

function writeRouteOrder(next: RouteOrderMap) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY_ROUTE_ORDER, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

function routeKey(userId: string, dayMs: number): string {
  const d = new Date(dayMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${userId}:${y}-${m}-${day}`;
}

export function getDayRouteOrder(userId: string, dayMs: number = Date.now()): string[] | null {
  const map = readRouteOrder();
  return map[routeKey(userId, dayMs)] ?? null;
}

export function applyRouteOrder(userId: string, order: string[], dayMs: number = Date.now()): void {
  const map = readRouteOrder();
  map[routeKey(userId, dayMs)] = order;
  writeRouteOrder(map);
}

/**
 * Build today's route: jobs in their current (user-applied) order and a
 * suggested optimised sequence. The optimiser is a cheap greedy nearest-
 * neighbour that prioritises hard time-bound jobs first (enroute/in-progress)
 * and then a simple distance heuristic on `location.lat/lng`.
 */
export type RoutePlan = {
  jobs: Job[];
  currentOrderIds: string[];
  suggestedOrderIds: string[];
  totalDistanceKm: number;
  suggestedDistanceKm: number;
};

export function routePlanForUser(userId: string, dayMs: number = Date.now()): RoutePlan {
  const jobs = jobsForDay(userId, dayMs);
  if (jobs.length === 0) {
    return {
      jobs: [],
      currentOrderIds: [],
      suggestedOrderIds: [],
      totalDistanceKm: 0,
      suggestedDistanceKm: 0,
    };
  }

  const customOrder = getDayRouteOrder(userId, dayMs);
  const byScheduled = [...jobs].sort(
    (a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime()
  );
  const currentIds = customOrder ?? byScheduled.map((j) => j.id);

  // Greedy NN optimisation, pinning any enroute/arrived/inProgress job first.
  const anchor = jobs.find((j) =>
    j.status === "enroute" || j.status === "arrived" || j.status === "inProgress" || j.status === "paused"
  );
  const rest = jobs.filter((j) => j.id !== anchor?.id);
  const order: Job[] = anchor ? [anchor] : [];
  // Start from the anchor's location, or fall back to the first scheduled job.
  let cursor = order[0] ?? byScheduled[0];
  if (!anchor) order.push(cursor);
  let pool = rest.filter((j) => j.id !== cursor.id);
  while (pool.length > 0) {
    pool.sort(
      (a, b) => distKm(cursor.location, a.location) - distKm(cursor.location, b.location)
    );
    cursor = pool[0];
    order.push(cursor);
    pool = pool.slice(1);
  }

  return {
    jobs,
    currentOrderIds: currentIds,
    suggestedOrderIds: order.map((j) => j.id),
    totalDistanceKm: sequenceDistance(currentIds, jobs),
    suggestedDistanceKm: sequenceDistance(order.map((j) => j.id), jobs),
  };
}

function distKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  // Equirectangular approximation — accurate enough for city-scale routes.
  const toRad = (v: number) => (v * Math.PI) / 180;
  const x = (toRad(b.lng) - toRad(a.lng)) * Math.cos((toRad(a.lat) + toRad(b.lat)) / 2);
  const y = toRad(b.lat) - toRad(a.lat);
  return Math.round(Math.sqrt(x * x + y * y) * 6371 * 10) / 10;
}

function sequenceDistance(ids: string[], jobs: Job[]): number {
  const map = new Map(jobs.map((j) => [j.id, j] as const));
  let total = 0;
  for (let i = 1; i < ids.length; i++) {
    const prev = map.get(ids[i - 1]);
    const cur = map.get(ids[i]);
    if (prev && cur) total += distKm(prev.location, cur.location);
  }
  return Math.round(total * 10) / 10;
}

/* ------------------------------------------------------------------ *
 * Tiny utilities                                                      *
 * ------------------------------------------------------------------ */

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/** Look up a friendly name for a user id via the team seed. */
function nameForUserId(id: string): string | null {
  // Cheap inline map so this module stays standalone (no cross-import on
  // SEED_TEAM would create a cycle otherwise).
  const KNOWN: Record<string, string> = {
    usr_prov_ind_001: "Dana Okafor",
    usr_prov_co_001: "Priya Raman",
    usr_prov_wrk_001: "Marcus Teller",
    usr_prov_wrk_002: "Amira Kovačević",
    usr_prov_wrk_003: "Jelani Osei",
  };
  return KNOWN[id] ?? null;
}
