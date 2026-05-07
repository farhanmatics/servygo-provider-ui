export const portalRoles = [
  "provider-company",
  "provider-individual",
  "worker",
] as const;

export type PortalRole = (typeof portalRoles)[number];

export type NavItem = {
  href: string;
  label: string;
};

export type CapabilitySet = {
  canManageWorkers: boolean;
  canViewCompanyMetrics: boolean;
  canManagePayouts: boolean;
};

export type Kpi = {
  label: string;
  value: string;
  tone?: "default" | "success" | "warning";
};

export type AlertItem = {
  title: string;
  description: string;
  tone: "warning" | "blocked" | "success";
};

export type PendingAction = {
  title: string;
  owner: string;
  dueLabel: string;
  tone: "warning" | "blocked" | "success";
};

export type ActivityItem = {
  title: string;
  timestamp: string;
  description: string;
};

export type OverviewSnapshot = {
  heading: string;
  subheading: string;
  kpis: Kpi[];
  alerts: AlertItem[];
  pendingActions: PendingAction[];
  recentActivity: ActivityItem[];
};

export type JobStatus =
  | "available"
  | "assigned"
  | "upcoming"
  | "in-progress"
  | "completed";

export type JobCard = {
  id: string;
  title: string;
  customerName: string;
  serviceType: string;
  location: string;
  scheduledFor: string;
  status: JobStatus;
  priceLabel: string;
  customerRating: string;
  allocationMode?: "direct" | "bidding";
  offerSummary?: string;
  availableUntil?: string;
  assignedWorker?: string;
};

export type CandidateWorker = {
  id: string;
  name: string;
  rating: string;
  availability: string;
  distanceLabel: string;
};

export type JobChecklistItem = {
  label: string;
  completed: boolean;
};

export type JobTimelineItem = {
  label: string;
  status: "done" | "current" | "upcoming";
  timestamp?: string;
};

export type JobEvidenceItem = {
  label: string;
  state: "uploaded" | "required" | "pending-review";
  note: string;
};

export type JobExecutionAction = {
  label: string;
  state: "ready" | "active" | "blocked" | "complete";
  note: string;
};

export type JobCustomerAction = {
  label: string;
  detail: string;
};

export type RouteSuggestion = {
  label: string;
  detail: string;
};

export type TrackingConsent = {
  state: "granted" | "required" | "paused";
  note: string;
};

export type SafetyAction = {
  label: string;
  status: "ready" | "escalated" | "monitoring";
  note: string;
};

export type BidStatus = "draft" | "pending" | "accepted" | "rejected";

export type BidActivity = {
  id: string;
  amountLabel: string;
  durationLabel: string;
  status: BidStatus;
  note: string;
  updatedAt: string;
};

export type JobDetail = JobCard & {
  description: string;
  notes: string;
  routeLabel: string;
  timerLabel?: string;
  settlementNote?: string;
  routeSuggestions: RouteSuggestion[];
  trackingConsent: TrackingConsent;
  safetyActions: SafetyAction[];
  checklist: JobChecklistItem[];
  timeline: JobTimelineItem[];
  evidenceItems: JobEvidenceItem[];
  executionActions: JobExecutionAction[];
  customerActions: JobCustomerAction[];
  bidActivity: BidActivity[];
  candidateWorkers: CandidateWorker[];
};

export type JobsSnapshot = {
  available: JobCard[];
  bidding: JobCard[];
  assigned: JobCard[];
  upcoming: JobCard[];
  inProgress: JobCard[];
  completed: JobCard[];
};

export type ScheduleMode = "team" | "personal";

export type DailyAvailability = {
  day: string;
  hours: string;
  coverage: "open" | "partial" | "full" | "unavailable";
};

export type AvailabilityDraft = {
  day: string;
  start: string;
  end: string;
  state: "editable" | "locked" | "provider-assigned";
};

export type BlackoutDate = {
  date: string;
  reason: string;
};

export type TeamCoverageItem = {
  day: string;
  booked: number;
  available: number;
  risk: "healthy" | "tight" | "critical";
};

export type ScheduleSnapshot = {
  mode: ScheduleMode;
  title: string;
  summary: string;
  availability: DailyAvailability[];
  editableAvailability: AvailabilityDraft[];
  blackoutDates: BlackoutDate[];
  teamCoverage: TeamCoverageItem[];
  overrideNote?: string;
  policyNotes: string[];
};

export type TeamMemberStatus =
  | "active"
  | "unavailable"
  | "pending-docs"
  | "suspended";

export type TeamMember = {
  id: string;
  name: string;
  roleLabel: string;
  status: TeamMemberStatus;
  rating: string;
  nextShift: string;
  certificationsLabel: string;
};

export type TeamSnapshot = {
  title: string;
  summary: string;
  members: TeamMember[];
  invitationBanner: string;
};

export type WorkerAssignment = {
  jobTitle: string;
  when: string;
  status: "upcoming" | "active" | "completed";
};

export type WorkerDetail = TeamMember & {
  availabilitySummary: string;
  notes: string;
  certifications: string[];
  recentAssignments: WorkerAssignment[];
};

export type SummaryCard = {
  label: string;
  value: string;
  tone?: "default" | "success" | "warning" | "blocked";
};

export type PayoutStatus = {
  state: "ready" | "processing" | "on-hold";
  label: string;
  note: string;
};

export type PayoutRequestState = {
  label: string;
  note: string;
  minimumAmount: string;
  feeNote: string;
};

export type BankAccountSummary = {
  ownerLabel: string;
  institutionLabel: string;
  accountMask: string;
  status: "connected" | "needs-update" | "pending-review";
};

export type EarningsBreakdownItem = {
  label: string;
  amountLabel: string;
  note: string;
};

export type TransactionItem = {
  id: string;
  title: string;
  date: string;
  amountLabel: string;
  status: "paid" | "processing" | "held";
};

export type EarningsSnapshot = {
  title: string;
  summary: string;
  summaryCards: SummaryCard[];
  payoutStatus: PayoutStatus;
  payoutRequest: PayoutRequestState;
  bankAccount: BankAccountSummary;
  earningsBreakdown: EarningsBreakdownItem[];
  transactions: TransactionItem[];
};

export type DocumentState =
  | "verified"
  | "pending-review"
  | "expiring"
  | "rejected";

export type DocumentItem = {
  id: string;
  name: string;
  state: DocumentState;
  note: string;
  dueLabel?: string;
  renewalAction?: string;
};

export type DocumentRenewalItem = {
  id: string;
  title: string;
  status: "upcoming" | "urgent" | "suspended";
  note: string;
};

export type DocumentReuploadGuide = {
  title: string;
  note: string;
  requiredItems: string[];
};

export type SuspensionImpact = {
  title: string;
  note: string;
};

export type DocumentsSnapshot = {
  title: string;
  summary: string;
  documents: DocumentItem[];
  renewalQueue: DocumentRenewalItem[];
  reuploadGuide?: DocumentReuploadGuide;
  suspensionImpact?: SuspensionImpact;
};

export type ReviewSummary = {
  averageRating: string;
  totalReviews: string;
  highlight: string;
};

export type DisputeItem = {
  id: string;
  title: string;
  status: "awaiting-response" | "under-review" | "resolved";
  updatedAt: string;
  note: string;
};

export type RiskFlag = {
  id: string;
  title: string;
  severity: "watch" | "elevated" | "critical";
  note: string;
};

export type IssuesSnapshot = {
  title: string;
  summary: string;
  reviewSummary: ReviewSummary;
  disputes: DisputeItem[];
  riskFlags: RiskFlag[];
};

export type NotificationChannel = "push" | "email" | "in-app";

export type NotificationItem = {
  id: string;
  title: string;
  detail: string;
  receivedAt: string;
  channel: NotificationChannel;
  state: "unread" | "read" | "action-required";
};

export type NotificationsSnapshot = {
  title: string;
  summary: string;
  unreadCount: string;
  escalationNote: string;
  items: NotificationItem[];
  safetyHistory: Array<{
    id: string;
    title: string;
    status: "sent" | "monitoring" | "resolved";
    updatedAt: string;
  }>;
};

export type ConversationSummary = {
  id: string;
  jobId: string;
  participantName: string;
  contextLabel: string;
  lastMessage: string;
  updatedAt: string;
  unread: boolean;
};

export type MessageAuthor = "customer" | "provider" | "worker" | "system";

export type MessageAttachment = {
  label: string;
  state: "preview" | "shared";
};

export type MessageItem = {
  id: string;
  author: MessageAuthor;
  text: string;
  sentAt: string;
  attachments?: MessageAttachment[];
};

export type ConversationDetail = {
  id: string;
  jobId: string;
  participantName: string;
  contextLabel: string;
  statusNote: string;
  messages: MessageItem[];
  composerHint: string;
};

export type MessagesSnapshot = {
  title: string;
  summary: string;
  unreadCount: string;
  escalationNote: string;
  conversations: ConversationSummary[];
  activeConversationId: string;
};

export type PerformanceMetric = {
  label: string;
  value: string;
  tone?: "default" | "success" | "warning";
};

export type CustomerQuote = {
  id: string;
  customer: string;
  quote: string;
  receivedAt: string;
};

export type PerformanceSnapshot = {
  title: string;
  summary: string;
  tierLabel: string;
  metrics: PerformanceMetric[];
  coachingNotes: string[];
  customerQuotes: CustomerQuote[];
  trustSignals: Array<{
    id: string;
    title: string;
    severity: "healthy" | "watch" | "critical";
    note: string;
  }>;
};
