import type { ProviderPersona, ServiceCategory } from "@/lib/auth/types";

/* --------------------------------------------------------------------------
 * Jobs
 * ------------------------------------------------------------------------ */

export type JobStatus =
  | "open" // on market — accepting bids
  | "bidding" // user has placed a bid, awaiting outcome
  | "offered" // direct offer, awaiting accept
  | "scheduled" // accepted / won, not yet underway
  | "enroute" // pro / worker traveling
  | "arrived" // on-site, work timer not yet started
  | "inProgress" // clocked in on-site
  | "paused"
  | "awaitingConfirm" // work done, waiting for customer to confirm
  | "completed"
  | "cancelled"
  | "disputed";

export type JobCancellationReason =
  | "customer-unreachable"
  | "site-unsafe"
  | "scope-mismatch"
  | "equipment-failure"
  | "personal-emergency"
  | "other";

export type JobPhotoKind = "before" | "after";

/** A single photographed evidence item. Mock-only — URL is a blob/object URL. */
export type JobPhoto = {
  id: string;
  kind: JobPhotoKind;
  url: string;
  capturedAt: string; // ISO
  lat?: number;
  lng?: number;
  /** Mock label for the location capture (human-friendly). */
  locationLabel?: string;
};

export type JobPricingMode = "fixed" | "hourly" | "quote";

export type JobLocation = {
  id: string;
  label: string;
  addressLine: string;
  city: string;
  region: string;
  postalCode: string;
  lat: number;
  lng: number;
  notes?: string;
};

export type JobCustomer = {
  id: string;
  firstName: string;
  lastName: string;
  phoneMasked: string;
  ratingAverage: number;
  ratingCount: number;
  avatarUrl?: string | null;
};

export type JobBid = {
  id: string;
  jobId: string;
  providerId: string;
  amount: number;
  message?: string;
  submittedAt: string;
  status: "pending" | "accepted" | "rejected" | "withdrawn";
};

export type JobAssignment = {
  jobId: string;
  /** The user id actually doing the work (worker or individual pro). */
  assigneeId: string;
  /** Who assigned it (company admin, or self for solo pros). */
  assignedBy: string;
  assignedAt: string;
};

export type Job = {
  id: string;
  title: string;
  category: ServiceCategory;
  status: JobStatus;
  pricingMode: JobPricingMode;
  /** Budget the customer published (fixed) or accepted (hourly / quote). */
  budget: number;
  currency: string;
  description: string;
  location: JobLocation;
  customer: JobCustomer;
  scheduledFor: string; // ISO
  estimatedDurationMin: number;
  photos: string[];
  postedAt: string;
  /** Populated on `offered` + scheduled+ statuses. */
  assignedTo?: string;
  /** Travel started — set when `markEnroute` is called. */
  startedAt?: string;
  /** Arrival on site. */
  arrivedAt?: string;
  /** On-site work timer start. May differ from `arrivedAt` if there's prep. */
  workStartedAt?: string;
  /** When the job first entered `awaitingConfirm`. */
  awaitingConfirmAt?: string;
  /** ISO at which an unconfirmed completion auto-confirms. */
  autoConfirmAt?: string;
  completedAt?: string;
  /** Pause tracking — `pausedAt` is set when currently paused; accumulates
   *  into `pausedMs` once resumed. */
  pausedAt?: string;
  pausedMs?: number;
  /** Completion notes captured on the `/complete` step. */
  completionNotes?: string;
  /** Cancellation metadata (set by `/cancel`). */
  cancelledAt?: string;
  cancellationReason?: JobCancellationReason;
  cancellationNote?: string;
  cancellationPenalty?: number;
  /** Before/after evidence photos, separate from the customer-posted `photos`. */
  beforePhotos?: JobPhoto[];
  afterPhotos?: JobPhoto[];
  /** Open-market jobs only — the current bid window closes here. */
  bidDeadline?: string;
};

/* --------------------------------------------------------------------------
 * Availability
 * ------------------------------------------------------------------------ */

export type AvailabilityWindow = {
  /** Monday = 1, Sunday = 0 — ISO weekday compatible. */
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** 24h `HH:mm`. */
  start: string;
  end: string;
};

export type AvailabilityBlackout = {
  id: string;
  startsAt: string;
  endsAt: string;
  reason?: string;
};

export type AvailabilityRecord = {
  userId: string;
  weekly: AvailabilityWindow[];
  blackouts: AvailabilityBlackout[];
  travelRadiusKm: number;
  autoAccept: boolean;
};

/* --------------------------------------------------------------------------
 * Documents / compliance
 * ------------------------------------------------------------------------ */

export type DocumentKind =
  | "government-id"
  | "driver-licence"
  | "criminal-check"
  | "business-licence"
  | "insurance-certificate"
  | "tax-form"
  | "vehicle-registration";

export type DocumentStatus =
  | "missing"
  | "pending-review"
  | "verified"
  | "rejected"
  | "expires-soon"
  | "expired";

/** Admin / reviewer trail on a document (FR-12 detail view). */
export type DocumentDecisionEntry = {
  at: string;
  actor: string;
  action: "submitted" | "approved" | "rejected" | "requested-info" | "note";
  detail?: string;
};

export type DocumentRecord = {
  id: string;
  ownerId: string;
  kind: DocumentKind;
  label: string;
  status: DocumentStatus;
  uploadedAt?: string;
  verifiedAt?: string;
  expiresAt?: string;
  rejectionReason?: string;
  issuingAuthority?: string;
  documentNumber?: string;
  decisionLog?: DocumentDecisionEntry[];
  /** Mock preview URL (placeholder image). */
  previewUrl?: string;
};

/** Shelf grouping for the documents centre (FR-12.1). */
export type DocumentShelfSection =
  | "identity"
  | "licence"
  | "insurance"
  | "certifications"
  | "business";

/* --------------------------------------------------------------------------
 * Earnings
 * ------------------------------------------------------------------------ */

export type EarningsEntry = {
  id: string;
  jobId: string;
  /** Who receives this ledger line on the platform wallet (mock ACL). */
  recipientId: string;
  earnedAt: string; // ISO day
  gross: number;
  fees: number;
  net: number;
  /** Customer tip routed in full to the provider (FR-8). */
  tip?: number;
  status: "pending" | "cleared" | "paid-out" | "held";
  currency: string;
};

export type PayoutRequest = {
  id: string;
  amount: number;
  currency: string;
  requestedAt: string;
  paidAt?: string;
  status: "queued" | "processing" | "paid" | "failed";
  destination: string; // last 4 digits
  requesterId?: string;
};

/** One-off wallet debits (policy penalties, chargebacks, etc.). */
export type WalletDeduction = {
  id: string;
  recipientId: string;
  jobId?: string;
  label: string;
  amount: number;
  currency: string;
  occurredAt: string;
};

/** Org-level roll-up for the company financial dashboard (FR-8.7 mock). */
export type CompanyWorkerEarningsRow = {
  workerId: string;
  workerName: string;
  jobsCompleted: number;
  gross: number;
  platformFees: number;
  tips: number;
  netToWorker: number;
  netToOrg: number;
  currency: string;
};

/* --------------------------------------------------------------------------
 * Reviews & performance
 * ------------------------------------------------------------------------ */

export type RatingEntry = {
  id: string;
  /** Provider who received the review (mock ACL). */
  providerId: string;
  jobId: string;
  authorName: string;
  stars: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  tags?: string[];
  createdAt: string;
  response?: string;
  respondedAt?: string;
};

export type PerformanceSnapshot = {
  userId: string;
  completedJobs: number;
  onTimePct: number;
  acceptanceRate: number;
  cancellationRate: number;
  responseMedianMin: number;
  rating: number;
  ratingCount: number;
  rankingTier: "core" | "trusted" | "top" | "elite";
  streakDays: number;
};

/** FR-11.4 — trust & safety flags visible to the subject. */
export type RiskFlagStage =
  | "intake"
  | "triage"
  | "investigation"
  | "resolution"
  | "appeal";

export type RiskFlagCategory =
  | "gps-inconsistency"
  | "cancellation-pattern"
  | "bidding-pattern"
  | "customer-complaint";

export type RiskFlag = {
  id: string;
  userId: string;
  category: RiskFlagCategory;
  stage: RiskFlagStage;
  openedAt: string;
  summary: string;
  appealDeadline?: string;
};

export type MonthlyPerformanceStat = {
  month: string;
  completedJobs: number;
  avgRating: number;
  onTimePct: number;
  responseMedianMin: number;
};

/* --------------------------------------------------------------------------
 * Messaging
 * ------------------------------------------------------------------------ */

export type MessageThreadKind = "customer" | "team" | "support";

export type MessageThread = {
  id: string;
  kind: MessageThreadKind;
  jobId?: string;
  participants: Array<{
    id: string;
    name: string;
    avatarUrl?: string | null;
  }>;
  lastMessagePreview: string;
  lastMessageAt: string;
  unreadCount: number;
};

export type ChatMessage = {
  id: string;
  threadId: string;
  senderId: string;
  body: string;
  sentAt: string;
  attachments?: Array<{ kind: "image" | "file"; url: string; label?: string }>;
  readBy?: string[];
  /** When set, render as a centered system pill instead of a chat bubble (FR-9.7). */
  systemLabel?: string;
};

/* --------------------------------------------------------------------------
 * Notifications
 * ------------------------------------------------------------------------ */

export type NotificationKind =
  | "new-offer"
  | "bid-won"
  | "bid-lost"
  | "schedule-change"
  | "message"
  | "payout"
  | "document-expiring"
  | "dispute"
  | "system";

export type NotificationItem = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  href?: string;
};

/* --------------------------------------------------------------------------
 * Team / workforce (company persona)
 * ------------------------------------------------------------------------ */

export type TeamMember = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  avatarUrl?: string | null;
  role: "admin" | "dispatcher" | "worker";
  title?: string;
  status: "active" | "invited" | "paused" | "removed";
  completedJobs: number;
  rating: number;
  joinedAt: string;
  /** Mock coverage labels for roster filters (FR-12.1). */
  coverageLabels?: string[];
};

/* --------------------------------------------------------------------------
 * Territories / service area
 * ------------------------------------------------------------------------ */

export type Territory = {
  id: string;
  name: string;
  centerLat: number;
  centerLng: number;
  radiusKm: number;
  categories: ServiceCategory[];
};

/* --------------------------------------------------------------------------
 * Aggregate dashboard
 * ------------------------------------------------------------------------ */

export type DashboardSnapshot = {
  persona: ProviderPersona;
  todayJobs: Job[];
  upcoming: Job[];
  marketJobs: Job[];
  pendingDocs: DocumentRecord[];
  earningsWeek: {
    gross: number;
    net: number;
    currency: string;
    jobs: number;
  };
  earningsMonth: {
    gross: number;
    net: number;
    currency: string;
    jobs: number;
  };
  notifications: NotificationItem[];
};
