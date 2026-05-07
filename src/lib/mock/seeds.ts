import type {
  AvailabilityRecord,
  ChatMessage,
  CompanyWorkerEarningsRow,
  DocumentRecord,
  EarningsEntry,
  Job,
  JobBid,
  MessageThread,
  NotificationItem,
  PayoutRequest,
  WalletDeduction,
  PerformanceSnapshot,
  RatingEntry,
  RiskFlag,
  TeamMember,
  Territory,
} from "./types";
import type { WorkerInvite } from "@/lib/auth/types";

/**
 * Hand-curated fixtures. Small on purpose — enough variety to exercise the
 * UI (happy path, empty state, error state, edge cases) without drowning the
 * developer in data. Real API integrations will swap these out.
 */

const now = Date.now();
const hours = (h: number) => 1000 * 60 * 60 * h;
const days = (d: number) => hours(24 * d);
const iso = (ms: number) => new Date(ms).toISOString();

export const SASK_LOCATION = {
  id: "loc_001",
  label: "Riverbend residence",
  addressLine: "415 Spadina Crescent",
  city: "Saskatoon",
  region: "SK",
  postalCode: "S7L 1S4",
  lat: 52.1332,
  lng: -106.6615,
};

/* ---------------------------------------------------------------------- */
/* Jobs                                                                    */
/* ---------------------------------------------------------------------- */

export const SEED_JOBS: Job[] = [
  {
    id: "job_001",
    title: "Deep clean — 3-bed, 2-bath home",
    category: "cleaning",
    status: "offered",
    pricingMode: "fixed",
    budget: 220,
    currency: "CAD",
    description:
      "First-time deep clean before move-in. Focus on kitchen appliances, bathrooms, baseboards. No pets. Keys at lockbox 1234.",
    location: { ...SASK_LOCATION, id: "loc_002", label: "Willowgrove home" },
    customer: {
      id: "cust_001",
      firstName: "Hailey",
      lastName: "Benson",
      phoneMasked: "(306) •••-••42",
      ratingAverage: 4.9,
      ratingCount: 12,
    },
    scheduledFor: iso(now + hours(6)),
    estimatedDurationMin: 210,
    photos: [],
    postedAt: iso(now - hours(2)),
  },
  {
    id: "job_002",
    title: "Weekly lawn mow + edge",
    category: "lawn",
    status: "scheduled",
    pricingMode: "fixed",
    budget: 65,
    currency: "CAD",
    description:
      "Standard weekly mow. Rear gate unlocked. Please bag clippings.",
    location: {
      ...SASK_LOCATION,
      id: "loc_003",
      label: "Varsity View duplex",
      addressLine: "1220 7th Ave N",
    },
    customer: {
      id: "cust_002",
      firstName: "Marco",
      lastName: "Quintero",
      phoneMasked: "(306) •••-••05",
      ratingAverage: 4.7,
      ratingCount: 32,
    },
    scheduledFor: iso(now + days(1)),
    estimatedDurationMin: 45,
    photos: [],
    postedAt: iso(now - days(2)),
    assignedTo: "usr_prov_wrk_001",
  },
  {
    id: "job_003",
    title: "Full interior + exterior detail",
    category: "detailing",
    status: "open",
    pricingMode: "quote",
    budget: 0,
    currency: "CAD",
    description:
      "2021 Tesla Model Y. Kid spills on rear seats. Needs shampoo + odour neutralizer. Open to quotes with timeline.",
    location: {
      ...SASK_LOCATION,
      id: "loc_004",
      label: "Stonebridge condo",
      addressLine: "400 Cartwright St",
    },
    customer: {
      id: "cust_003",
      firstName: "Reema",
      lastName: "Sidhu",
      phoneMasked: "(306) •••-••81",
      ratingAverage: 5.0,
      ratingCount: 4,
    },
    scheduledFor: iso(now + days(3)),
    estimatedDurationMin: 180,
    photos: [],
    postedAt: iso(now - hours(5)),
    bidDeadline: iso(now + hours(18)),
  },
  {
    id: "job_004",
    title: "Hot tub relocation (20 min drive)",
    category: "hauling",
    status: "inProgress",
    pricingMode: "hourly",
    budget: 95,
    currency: "CAD",
    description:
      "6-person tub to be moved ~18 km. Customer will assist. Dolly provided.",
    location: {
      ...SASK_LOCATION,
      id: "loc_005",
      label: "Lakeridge acreage",
      addressLine: "RR#2 Range Rd 3054",
    },
    customer: {
      id: "cust_004",
      firstName: "Grant",
      lastName: "Vogel",
      phoneMasked: "(306) •••-••77",
      ratingAverage: 4.6,
      ratingCount: 19,
    },
    scheduledFor: iso(now - hours(2)),
    estimatedDurationMin: 240,
    photos: [],
    postedAt: iso(now - days(1)),
    assignedTo: "usr_prov_ind_001",
    startedAt: iso(now - hours(1)),
  },
  {
    id: "job_005",
    title: "Fence panel repair",
    category: "handyman",
    status: "completed",
    pricingMode: "fixed",
    budget: 145,
    currency: "CAD",
    description: "Two broken fence boards, pre-cut cedar supplied.",
    location: {
      ...SASK_LOCATION,
      id: "loc_006",
      label: "Nutana bungalow",
      addressLine: "902 Temperance St",
    },
    customer: {
      id: "cust_005",
      firstName: "Adeline",
      lastName: "Nguyen",
      phoneMasked: "(306) •••-••22",
      ratingAverage: 4.8,
      ratingCount: 9,
    },
    scheduledFor: iso(now - days(2)),
    estimatedDurationMin: 90,
    photos: [],
    postedAt: iso(now - days(3)),
    assignedTo: "usr_prov_ind_001",
    startedAt: iso(now - days(2)),
    completedAt: iso(now - days(2) + hours(1.5)),
  },
  {
    id: "job_006",
    title: "Post-construction cleanup",
    category: "cleaning",
    status: "open",
    pricingMode: "hourly",
    budget: 55,
    currency: "CAD",
    description:
      "Kitchen reno wrap-up — drywall dust, paint specks. 2-3 hours expected.",
    location: {
      ...SASK_LOCATION,
      id: "loc_007",
      label: "City Park townhouse",
      addressLine: "132 Saskatchewan Cr E",
    },
    customer: {
      id: "cust_006",
      firstName: "Chenyu",
      lastName: "Park",
      phoneMasked: "(306) •••-••60",
      ratingAverage: 4.9,
      ratingCount: 7,
    },
    scheduledFor: iso(now + days(2)),
    estimatedDurationMin: 180,
    photos: [],
    postedAt: iso(now - hours(10)),
    bidDeadline: iso(now + hours(28)),
  },
];

export const SEED_BIDS: JobBid[] = [
  {
    id: "bid_001",
    jobId: "job_003",
    providerId: "usr_prov_ind_001",
    amount: 189,
    message:
      "Can do Friday afternoon. Includes steam-extract + enzyme treatment.",
    submittedAt: iso(now - hours(2)),
    status: "pending",
  },
  {
    id: "bid_002",
    jobId: "job_006",
    providerId: "usr_prov_co_001",
    amount: 60,
    message: "Two-person team, 2.5 hours. Supplies included.",
    submittedAt: iso(now - hours(1)),
    status: "pending",
  },
];

/* ---------------------------------------------------------------------- */
/* Availability                                                            */
/* ---------------------------------------------------------------------- */

export const SEED_AVAILABILITY: AvailabilityRecord = {
  userId: "usr_prov_ind_001",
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
};

/* ---------------------------------------------------------------------- */
/* Documents                                                               */
/* ---------------------------------------------------------------------- */

export const SEED_DOCUMENTS: DocumentRecord[] = [
  {
    id: "doc_001",
    ownerId: "usr_prov_ind_001",
    kind: "government-id",
    label: "Government ID",
    status: "verified",
    uploadedAt: iso(now - days(60)),
    verifiedAt: iso(now - days(58)),
    expiresAt: iso(now + days(365 * 4)),
    issuingAuthority: "Province of Saskatchewan",
    documentNumber: "DL-****-9912",
    previewUrl: "/file.svg",
    decisionLog: [
      {
        at: iso(now - days(60)),
        actor: "Dana Okafor",
        action: "submitted",
        detail: "Uploaded front & back.",
      },
      {
        at: iso(now - days(58)),
        actor: "Servygo Trust & Safety",
        action: "approved",
        detail: "ID verified against selfie check.",
      },
    ],
  },
  {
    id: "doc_002",
    ownerId: "usr_prov_ind_001",
    kind: "criminal-check",
    label: "Criminal record check",
    status: "verified",
    uploadedAt: iso(now - days(40)),
    verifiedAt: iso(now - days(38)),
    expiresAt: iso(now + days(325)),
    issuingAuthority: "RCMP / CPIC partner",
    documentNumber: "CRC-2025-8841",
    decisionLog: [
      {
        at: iso(now - days(40)),
        actor: "Dana Okafor",
        action: "submitted",
      },
      {
        at: iso(now - days(38)),
        actor: "Servygo Trust & Safety",
        action: "approved",
      },
    ],
  },
  {
    id: "doc_003",
    ownerId: "usr_prov_ind_001",
    kind: "insurance-certificate",
    label: "General liability insurance",
    status: "expires-soon",
    uploadedAt: iso(now - days(330)),
    verifiedAt: iso(now - days(328)),
    expiresAt: iso(now + days(18)),
    issuingAuthority: "Mock Mutual Insurance",
    documentNumber: "POL-GL-009221",
    previewUrl: "/file.svg",
    decisionLog: [
      {
        at: iso(now - days(330)),
        actor: "Dana Okafor",
        action: "submitted",
      },
      {
        at: iso(now - days(328)),
        actor: "Servygo Trust & Safety",
        action: "approved",
      },
    ],
  },
  {
    id: "doc_006",
    ownerId: "usr_prov_ind_001",
    kind: "vehicle-registration",
    label: "Vehicle registration",
    status: "expired",
    uploadedAt: iso(now - days(400)),
    verifiedAt: iso(now - days(398)),
    expiresAt: iso(now - days(14)),
    issuingAuthority: "SGI",
    documentNumber: "REG-SK-****-01",
    previewUrl: "/file.svg",
    decisionLog: [
      {
        at: iso(now - days(400)),
        actor: "Dana Okafor",
        action: "submitted",
      },
      {
        at: iso(now - days(398)),
        actor: "Servygo Trust & Safety",
        action: "approved",
        detail: "Registration on file for service vehicle.",
      },
      {
        at: iso(now - days(14)),
        actor: "Servygo Compliance",
        action: "note",
        detail: "Policy: accounts with expired vehicle docs enter compliance hold (FR-12.3 mock).",
      },
    ],
  },
  {
    id: "doc_004",
    ownerId: "usr_prov_co_001",
    kind: "business-licence",
    label: "Business licence",
    status: "verified",
    uploadedAt: iso(now - days(200)),
    verifiedAt: iso(now - days(198)),
    expiresAt: iso(now + days(165)),
    issuingAuthority: "City of Regina",
    documentNumber: "BL-77821",
    previewUrl: "/file.svg",
    decisionLog: [
      {
        at: iso(now - days(200)),
        actor: "Priya Raman",
        action: "submitted",
      },
      {
        at: iso(now - days(198)),
        actor: "Servygo Trust & Safety",
        action: "approved",
      },
    ],
  },
  {
    id: "doc_005",
    ownerId: "usr_prov_co_001",
    kind: "tax-form",
    label: "GST/HST registration",
    status: "pending-review",
    uploadedAt: iso(now - days(1)),
    issuingAuthority: "CRA",
    documentNumber: "123456789 RT0001",
    previewUrl: "/file.svg",
    decisionLog: [
      {
        at: iso(now - days(1)),
        actor: "Priya Raman",
        action: "submitted",
        detail: "Uploaded Notice of registration.",
      },
    ],
  },
  {
    id: "doc_wrk_001",
    ownerId: "usr_prov_wrk_001",
    kind: "government-id",
    label: "Government ID",
    status: "verified",
    uploadedAt: iso(now - days(120)),
    verifiedAt: iso(now - days(118)),
    expiresAt: iso(now + days(600)),
    issuingAuthority: "Province of Saskatchewan",
    documentNumber: "ID-****-4410",
    decisionLog: [
      {
        at: iso(now - days(120)),
        actor: "Marcus Teller",
        action: "submitted",
      },
      {
        at: iso(now - days(118)),
        actor: "Servygo Trust & Safety",
        action: "approved",
      },
    ],
  },
  {
    id: "doc_wrk_002",
    ownerId: "usr_prov_wrk_001",
    kind: "insurance-certificate",
    label: "General liability (field)",
    status: "expires-soon",
    uploadedAt: iso(now - days(300)),
    verifiedAt: iso(now - days(298)),
    expiresAt: iso(now + days(22)),
    issuingAuthority: "BrightSquare master policy",
    documentNumber: "COI-BS-2024",
    decisionLog: [
      {
        at: iso(now - days(300)),
        actor: "Marcus Teller",
        action: "submitted",
      },
      {
        at: iso(now - days(298)),
        actor: "Servygo Trust & Safety",
        action: "approved",
      },
    ],
  },
  {
    id: "doc_wrk_003",
    ownerId: "usr_prov_wrk_001",
    kind: "driver-licence",
    label: "Driver licence",
    status: "verified",
    uploadedAt: iso(now - days(90)),
    verifiedAt: iso(now - days(88)),
    expiresAt: iso(now + days(1000)),
    issuingAuthority: "SGI",
    documentNumber: "CL-****-221",
  },
  {
    id: "doc_wrk_004",
    ownerId: "usr_prov_wrk_002",
    kind: "government-id",
    label: "Government ID",
    status: "verified",
    uploadedAt: iso(now - days(80)),
    verifiedAt: iso(now - days(78)),
    expiresAt: iso(now + days(700)),
    issuingAuthority: "Province of Saskatchewan",
    documentNumber: "ID-****-2201",
  },
  {
    id: "doc_wrk_006",
    ownerId: "usr_prov_wrk_002",
    kind: "insurance-certificate",
    label: "General liability (field)",
    status: "verified",
    uploadedAt: iso(now - days(70)),
    verifiedAt: iso(now - days(68)),
    expiresAt: iso(now + days(295)),
    issuingAuthority: "BrightSquare master policy",
    documentNumber: "COI-BS-2025-AK",
  },
  {
    id: "doc_wrk_005",
    ownerId: "usr_prov_wrk_003",
    kind: "government-id",
    label: "Government ID",
    status: "rejected",
    uploadedAt: iso(now - days(3)),
    rejectionReason: "Image unreadable — glare on photo.",
    decisionLog: [
      {
        at: iso(now - days(3)),
        actor: "Jelani Osei",
        action: "submitted",
      },
      {
        at: iso(now - days(2)),
        actor: "Servygo Trust & Safety",
        action: "rejected",
        detail: "Image unreadable — glare on photo.",
      },
    ],
  },
];

/* ---------------------------------------------------------------------- */
/* Earnings                                                                */
/* ---------------------------------------------------------------------- */

export const SEED_EARNINGS: EarningsEntry[] = [
  {
    id: "earn_001",
    jobId: "job_005",
    recipientId: "usr_prov_ind_001",
    earnedAt: iso(now - days(2)),
    gross: 145,
    fees: 14.5,
    net: 130.5,
    tip: 15,
    status: "cleared",
    currency: "CAD",
  },
  {
    id: "earn_002",
    jobId: "job_002",
    recipientId: "usr_prov_wrk_001",
    earnedAt: iso(now - days(9)),
    gross: 65,
    fees: 6.5,
    net: 58.5,
    tip: 8,
    status: "paid-out",
    currency: "CAD",
  },
  {
    id: "earn_003",
    jobId: "job_002",
    recipientId: "usr_prov_wrk_001",
    earnedAt: iso(now - days(16)),
    gross: 65,
    fees: 6.5,
    net: 58.5,
    status: "paid-out",
    currency: "CAD",
  },
  {
    id: "earn_004",
    jobId: "job_012",
    recipientId: "usr_prov_wrk_001",
    earnedAt: iso(now - days(4)),
    gross: 70,
    fees: 7,
    net: 63,
    tip: 12,
    status: "cleared",
    currency: "CAD",
  },
  {
    id: "earn_005",
    jobId: "job_004",
    recipientId: "usr_prov_ind_001",
    earnedAt: iso(now - hours(6)),
    gross: 95,
    fees: 9.5,
    net: 85.5,
    status: "pending",
    currency: "CAD",
  },
  {
    id: "earn_co_001",
    jobId: "job_002",
    recipientId: "usr_prov_co_001",
    earnedAt: iso(now - days(9)),
    gross: 9.75,
    fees: 0,
    net: 9.75,
    status: "cleared",
    currency: "CAD",
  },
  {
    id: "earn_co_002",
    jobId: "job_012",
    recipientId: "usr_prov_co_001",
    earnedAt: iso(now - days(4)),
    gross: 10.5,
    fees: 0,
    net: 10.5,
    status: "cleared",
    currency: "CAD",
  },
  {
    id: "earn_co_003",
    jobId: "job_010",
    recipientId: "usr_prov_co_001",
    earnedAt: iso(now - days(1)),
    gross: 5.5,
    fees: 0,
    net: 5.5,
    status: "cleared",
    currency: "CAD",
  },
];

export const SEED_WALLET_DEDUCTIONS: WalletDeduction[] = [
  {
    id: "ded_001",
    recipientId: "usr_prov_ind_001",
    jobId: "job_011",
    label: "Cancellation policy — last-minute window",
    amount: 16.25,
    currency: "CAD",
    occurredAt: iso(now - days(1)),
  },
];

export const SEED_PAYOUTS: PayoutRequest[] = [
  {
    id: "pay_001",
    amount: 420.75,
    currency: "CAD",
    requestedAt: iso(now - days(6)),
    paidAt: iso(now - days(5)),
    status: "paid",
    destination: "••1234",
    requesterId: "usr_prov_ind_001",
  },
  {
    id: "pay_002",
    amount: 200,
    currency: "CAD",
    requestedAt: iso(now - days(1)),
    status: "processing",
    destination: "••1234",
    requesterId: "usr_prov_ind_001",
  },
  {
    id: "pay_003",
    amount: 75,
    currency: "CAD",
    requestedAt: iso(now - days(14)),
    status: "failed",
    destination: "••9981",
    requesterId: "usr_prov_ind_001",
  },
];

/** Company dashboard: revenue attribution per worker (FR-8.7). */
export const SEED_COMPANY_WORKER_ROLLUP: CompanyWorkerEarningsRow[] = [
  {
    workerId: "usr_prov_wrk_001",
    workerName: "Marcus Teller",
    jobsCompleted: 12,
    gross: 1840,
    platformFees: 184,
    tips: 220,
    netToWorker: 1472,
    netToOrg: 184,
    currency: "CAD",
  },
  {
    workerId: "usr_prov_wrk_002",
    workerName: "Amira Kovačević",
    jobsCompleted: 8,
    gross: 1120,
    platformFees: 112,
    tips: 140,
    netToWorker: 896,
    netToOrg: 112,
    currency: "CAD",
  },
  {
    workerId: "usr_prov_wrk_003",
    workerName: "Jelani Osei",
    jobsCompleted: 5,
    gross: 650,
    platformFees: 65,
    tips: 75,
    netToWorker: 520,
    netToOrg: 65,
    currency: "CAD",
  },
];

/* ---------------------------------------------------------------------- */
/* Reviews                                                                 */
/* ---------------------------------------------------------------------- */

export const SEED_RATINGS: RatingEntry[] = [
  {
    id: "rat_001",
    providerId: "usr_prov_ind_001",
    jobId: "job_005",
    authorName: "Adeline N.",
    stars: 5,
    comment: "On time and left no mess. Fence looks great.",
    tags: ["Punctual", "Clean work"],
    createdAt: iso(now - days(2)),
  },
  {
    id: "rat_002",
    providerId: "usr_prov_wrk_001",
    jobId: "job_002",
    authorName: "Marco Q.",
    stars: 4,
    comment: "Great job overall; missed the back border once.",
    tags: ["Friendly"],
    createdAt: iso(now - days(9)),
  },
  {
    id: "rat_003",
    providerId: "usr_prov_ind_001",
    jobId: "job_004",
    authorName: "Grant V.",
    stars: 5,
    comment: "Careful with the hot tub — zero scratches. Would book again.",
    tags: ["Careful", "Professional"],
    createdAt: iso(now - days(16)),
  },
  {
    id: "rat_005",
    providerId: "usr_prov_wrk_001",
    jobId: "job_012",
    authorName: "Naima I.",
    stars: 5,
    comment: "Marcus was fast and polite — lawn looks sharp.",
    tags: ["Punctual"],
    createdAt: iso(now - days(4)),
  },
  {
    id: "rat_006",
    providerId: "usr_prov_wrk_001",
    jobId: "job_002",
    authorName: "Priya R.",
    stars: 5,
    comment: "Internal QA walk-through — customer delighted.",
    tags: ["Detail-oriented"],
    createdAt: iso(now - days(40)),
    response: "Thanks — edged the back strip on the follow-up visit.",
    respondedAt: iso(now - days(39)),
  },
  {
    id: "rat_007",
    providerId: "usr_prov_wrk_002",
    jobId: "job_009",
    authorName: "Serena A.",
    stars: 5,
    comment: "Walk-through was detailed — confident about Thursday’s start.",
    tags: ["Professional"],
    createdAt: iso(now - days(11)),
  },
];

export const SEED_PERFORMANCE_SNAPSHOTS: PerformanceSnapshot[] = [
  {
    userId: "usr_prov_ind_001",
    completedJobs: 63,
    onTimePct: 0.97,
    acceptanceRate: 0.89,
    cancellationRate: 0.02,
    responseMedianMin: 6,
    rating: 4.7,
    ratingCount: 63,
    rankingTier: "trusted",
    streakDays: 14,
  },
  {
    userId: "usr_prov_co_001",
    completedJobs: 12,
    onTimePct: 0.94,
    acceptanceRate: 0.91,
    cancellationRate: 0.03,
    responseMedianMin: 9,
    rating: 4.8,
    ratingCount: 12,
    rankingTier: "top",
    streakDays: 6,
  },
  {
    userId: "usr_prov_wrk_001",
    completedJobs: 87,
    onTimePct: 0.95,
    acceptanceRate: 0.88,
    cancellationRate: 0.04,
    responseMedianMin: 5,
    rating: 4.9,
    ratingCount: 87,
    rankingTier: "top",
    streakDays: 21,
  },
  {
    userId: "usr_prov_wrk_002",
    completedJobs: 46,
    onTimePct: 0.92,
    acceptanceRate: 0.86,
    cancellationRate: 0.05,
    responseMedianMin: 8,
    rating: 4.8,
    ratingCount: 46,
    rankingTier: "trusted",
    streakDays: 3,
  },
  {
    userId: "usr_prov_wrk_003",
    completedJobs: 0,
    onTimePct: 1,
    acceptanceRate: 0.75,
    cancellationRate: 0,
    responseMedianMin: 12,
    rating: 0,
    ratingCount: 0,
    rankingTier: "core",
    streakDays: 0,
  },
];

/** @deprecated Use `SEED_PERFORMANCE_SNAPSHOTS` or `performanceSnapshotForUser`. */
export const SEED_PERFORMANCE: PerformanceSnapshot =
  SEED_PERFORMANCE_SNAPSHOTS[0];

export const SEED_RISK_FLAGS: RiskFlag[] = [
  {
    id: "risk_001",
    userId: "usr_prov_wrk_001",
    category: "gps-inconsistency",
    stage: "investigation",
    openedAt: iso(now - days(6)),
    summary:
      "Three completed jobs show arrival pings >800 m from the service address within a 10-minute window.",
    appealDeadline: iso(now + days(8)),
  },
  {
    id: "risk_002",
    userId: "usr_prov_wrk_001",
    category: "cancellation-pattern",
    stage: "triage",
    openedAt: iso(now - days(2)),
    summary:
      "Two last-minute cancellations within 14 days — policy team reviewing pattern vs. legitimate conflicts.",
  },
];

/* ---------------------------------------------------------------------- */
/* Messaging                                                               */
/* ---------------------------------------------------------------------- */

export const SEED_THREADS: MessageThread[] = [
  {
    id: "thr_001",
    kind: "customer",
    jobId: "job_001",
    participants: [
      { id: "cust_001", name: "Hailey Benson" },
      { id: "usr_prov_ind_001", name: "Dana Okafor" },
    ],
    lastMessagePreview: "Lockbox code 1234 — use the side door.",
    lastMessageAt: iso(now - hours(0.5)),
    unreadCount: 2,
  },
  {
    id: "thr_job_job_013",
    kind: "customer",
    jobId: "job_013",
    participants: [
      { id: "cust_013", name: "Jordan Farrow" },
      { id: "usr_prov_wrk_001", name: "Marcus Teller" },
    ],
    lastMessagePreview: "Sounds good — supplies are in the supply closet.",
    lastMessageAt: iso(now - hours(0.25)),
    unreadCount: 1,
  },
  {
    id: "thr_job_job_014",
    kind: "customer",
    jobId: "job_014",
    participants: [
      { id: "cust_014", name: "Rafa Oduya" },
      { id: "usr_prov_wrk_001", name: "Marcus Teller" },
    ],
    lastMessagePreview: "Thanks for the quick turnaround today.",
    lastMessageAt: iso(now - hours(1.5)),
    unreadCount: 0,
  },
  {
    id: "thr_002",
    kind: "team",
    participants: [
      { id: "usr_prov_co_001", name: "Priya Raman" },
      { id: "usr_prov_wrk_001", name: "Marcus Teller" },
    ],
    lastMessagePreview: "Moving the Varsity mow to 10 am tomorrow.",
    lastMessageAt: iso(now - hours(3)),
    unreadCount: 0,
  },
];

export const SEED_MESSAGES: ChatMessage[] = [
  {
    id: "msg_000",
    threadId: "thr_001",
    senderId: "system",
    body: "",
    sentAt: iso(now - hours(2)),
    systemLabel: "Booking confirmed — customer can message you until the job completes.",
  },
  {
    id: "msg_001",
    threadId: "thr_001",
    senderId: "cust_001",
    body: "Hi! Just confirming you're coming this afternoon?",
    sentAt: iso(now - hours(1)),
    readBy: ["cust_001", "usr_prov_ind_001"],
  },
  {
    id: "msg_002",
    threadId: "thr_001",
    senderId: "usr_prov_ind_001",
    body: "Yes — arriving ~2:45 pm. Supplies in hand.",
    sentAt: iso(now - hours(0.8)),
    readBy: ["usr_prov_ind_001"],
  },
  {
    id: "msg_003",
    threadId: "thr_001",
    senderId: "cust_001",
    body: "Lockbox code 1234 — use the side door.",
    sentAt: iso(now - hours(0.5)),
    readBy: ["cust_001"],
  },
  {
    id: "msg_013a",
    threadId: "thr_job_job_013",
    senderId: "cust_013",
    body: "The office key is with building security — mention BrightSquare.",
    sentAt: iso(now - hours(1.2)),
    readBy: ["cust_013"],
  },
  {
    id: "msg_013b",
    threadId: "thr_job_job_013",
    senderId: "usr_prov_wrk_001",
    body: "Got it — on site now. Starting the deep clean from the kitchen.",
    sentAt: iso(now - hours(0.5)),
    readBy: ["usr_prov_wrk_001"],
  },
  {
    id: "msg_013c",
    threadId: "thr_job_job_013",
    senderId: "cust_013",
    body: "Sounds good — supplies are in the supply closet.",
    sentAt: iso(now - hours(0.25)),
    readBy: ["cust_013"],
  },
  {
    id: "msg_014a",
    threadId: "thr_job_job_014",
    senderId: "system",
    body: "",
    sentAt: iso(now - hours(3)),
    systemLabel: "Job submitted — awaiting customer confirmation.",
  },
  {
    id: "msg_014b",
    threadId: "thr_job_job_014",
    senderId: "usr_prov_wrk_001",
    body: "Drain is flowing normally again. Let me know if you notice any leaks.",
    sentAt: iso(now - hours(2)),
    readBy: ["usr_prov_wrk_001"],
  },
  {
    id: "msg_014c",
    threadId: "thr_job_job_014",
    senderId: "cust_014",
    body: "Thanks for the quick turnaround today.",
    sentAt: iso(now - hours(1.5)),
    readBy: ["cust_014"],
  },
  {
    id: "msg_team_a",
    threadId: "thr_002",
    senderId: "usr_prov_co_001",
    body: "Morning Marcus — can you bump the Varsity mow to 10 am?",
    sentAt: iso(now - hours(4)),
    readBy: ["usr_prov_co_001"],
  },
  {
    id: "msg_team_b",
    threadId: "thr_002",
    senderId: "usr_prov_wrk_001",
    body: "Works for me. I'll update the route plan.",
    sentAt: iso(now - hours(3)),
    readBy: ["usr_prov_wrk_001"],
  },
];

/* ---------------------------------------------------------------------- */
/* Notifications                                                           */
/* ---------------------------------------------------------------------- */

export const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "ntf_001",
    kind: "new-offer",
    title: "New offer — Deep clean $220",
    body: "Hailey B. asked for you by name. 3-bed home at Spadina Crescent.",
    createdAt: iso(now - hours(2)),
    read: false,
    href: "/jobs/job_001",
  },
  {
    id: "ntf_002",
    kind: "document-expiring",
    title: "Insurance expires in 18 days",
    body: "Upload a refreshed certificate to avoid pausing your schedule.",
    createdAt: iso(now - hours(6)),
    read: false,
    href: "/documents",
  },
  {
    id: "ntf_003",
    kind: "message",
    title: "Hailey B. sent a message",
    body: "Lockbox code 1234 — use the side door.",
    createdAt: iso(now - hours(0.5)),
    read: false,
    href: "/messages/job_001",
  },
  {
    id: "ntf_004",
    kind: "payout",
    title: "Payout $420.75 deposited",
    body: "Transfer to ••1234 cleared yesterday.",
    createdAt: iso(now - days(5)),
    read: true,
  },
];

/* ---------------------------------------------------------------------- */
/* Team (company persona)                                                  */
/* ---------------------------------------------------------------------- */

export const SEED_TEAM: TeamMember[] = [
  {
    id: "usr_prov_wrk_001",
    firstName: "Marcus",
    lastName: "Teller",
    email: "marcus.t@brightsquare.co",
    phone: "+1 (306) 555-0177",
    role: "worker",
    title: "Lead cleaner",
    status: "active",
    completedJobs: 87,
    rating: 4.9,
    joinedAt: iso(now - days(180)),
    coverageLabels: ["Saskatoon Metro", "Cleaning", "Lawn"],
  },
  {
    id: "usr_prov_wrk_002",
    firstName: "Amira",
    lastName: "Kovačević",
    email: "amira@brightsquare.co",
    phone: "+1 (306) 555-0134",
    role: "worker",
    title: "Cleaning specialist",
    status: "active",
    completedJobs: 46,
    rating: 4.8,
    joinedAt: iso(now - days(95)),
    coverageLabels: ["Saskatoon Metro", "Cleaning"],
  },
  {
    id: "usr_prov_wrk_003",
    firstName: "Jelani",
    lastName: "Osei",
    email: "jelani@brightsquare.co",
    phone: "+1 (306) 555-0166",
    role: "worker",
    title: "Lawn & grounds",
    status: "invited",
    completedJobs: 0,
    rating: 0,
    joinedAt: iso(now - days(2)),
  },
  {
    id: "usr_prov_disp_001",
    firstName: "Sam",
    lastName: "Rowling",
    email: "sam@brightsquare.co",
    phone: "+1 (306) 555-0199",
    role: "dispatcher",
    status: "active",
    completedJobs: 0,
    rating: 0,
    joinedAt: iso(now - days(210)),
    coverageLabels: ["Dispatch", "All territories"],
  },
];

export const SEED_INVITES: WorkerInvite[] = [
  {
    token: "inv_brightsquare_jelani",
    organizationId: "org_brightsquare_001",
    organizationName: "BrightSquare Services",
    invitedEmail: "jelani@brightsquare.co",
    invitedPhone: "+1 (306) 555-0166",
    firstName: "Jelani",
    lastName: "Osei",
    title: "Lawn & grounds",
    coverageNote: "Saskatoon lawn routes",
    status: "pending",
    expiresAt: iso(now + days(5)),
    createdBy: "usr_prov_co_001",
    createdAt: iso(now - days(2)),
  },
  {
    token: "inv_brightsquare_expired",
    organizationId: "org_brightsquare_001",
    organizationName: "BrightSquare Services",
    invitedEmail: "alex.p@example.com",
    invitedPhone: "+1 (306) 555-0140",
    firstName: "Alex",
    lastName: "Perez",
    title: "Handyman",
    status: "expired",
    expiresAt: iso(now - days(3)),
    createdBy: "usr_prov_co_001",
    createdAt: iso(now - days(20)),
    lastNudgedAt: iso(now - days(8)),
  },
];

/* ---------------------------------------------------------------------- */
/* Territories                                                             */
/* ---------------------------------------------------------------------- */

export const SEED_TERRITORIES: Territory[] = [
  {
    id: "ter_001",
    name: "Saskatoon Metro",
    centerLat: 52.1332,
    centerLng: -106.6615,
    radiusKm: 25,
    categories: ["cleaning", "lawn", "handyman"],
  },
  {
    id: "ter_002",
    name: "Warman / Martensville",
    centerLat: 52.3217,
    centerLng: -106.5847,
    radiusKm: 18,
    categories: ["cleaning", "lawn"],
  },
];
