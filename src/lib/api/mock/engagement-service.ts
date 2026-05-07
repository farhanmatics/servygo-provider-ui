import type { EngagementService } from "@/lib/api/contracts/engagement";
import {
  applyMockLatency,
  maybeThrowMockError,
  type MockControls,
} from "@/lib/mock-controls";
import type {
  NotificationsSnapshot,
  PerformanceSnapshot,
  PortalRole,
} from "@/types/portal";

const notificationsSnapshots: Record<PortalRole, NotificationsSnapshot> = {
  "provider-company": {
    title: "Operational notifications and escalations",
    summary:
      "Track job offers, worker readiness alerts, customer communication events, and payout-related notices in one queue.",
    unreadCount: "6 unread",
    escalationNote:
      "Critical issues still need stronger backend delivery logic later, but this screen now maps the real notification center the SRS expects.",
    items: [
      {
        id: "notif-company-1",
        title: "Worker document expires in 3 days",
        detail: "WHMIS renewal for Marcus Reed will block dispatch eligibility if not updated.",
        receivedAt: "5 min ago",
        channel: "in-app",
        state: "action-required",
      },
      {
        id: "notif-company-2",
        title: "Customer sent a job message",
        detail: "Prairie Legal Group asked for arrival confirmation on tomorrow's first clean.",
        receivedAt: "22 min ago",
        channel: "push",
        state: "unread",
      },
      {
        id: "notif-company-3",
        title: "Payout batch remains on hold",
        detail: "Reconnect the settlement account before the Friday transfer window closes.",
        receivedAt: "1 hr ago",
        channel: "email",
        state: "read",
      },
    ],
    safetyHistory: [
      {
        id: "safety-company-1",
        title: "Late-night site access alert acknowledged by operations",
        status: "resolved",
        updatedAt: "Apr 18",
      },
    ],
  },
  "provider-individual": {
    title: "Personal job and account notifications",
    summary:
      "Review assignment alerts, customer messages, and compliance reminders without leaving the provider shell.",
    unreadCount: "4 unread",
    escalationNote:
      "The mock queue already reflects the web-app notification center required by the SRS, even though push delivery is not wired yet.",
    items: [
      {
        id: "notif-individual-1",
        title: "New assignment available",
        detail: "A move-out cleaning request is ready for review in tomorrow's afternoon slot.",
        receivedAt: "9 min ago",
        channel: "push",
        state: "unread",
      },
      {
        id: "notif-individual-2",
        title: "Customer sent a coordination note",
        detail: "The customer shared building access instructions for the next appointment.",
        receivedAt: "31 min ago",
        channel: "in-app",
        state: "unread",
      },
      {
        id: "notif-individual-3",
        title: "Insurance resubmission is under review",
        detail: "Compliance has received your updated liability insurance record.",
        receivedAt: "Yesterday",
        channel: "email",
        state: "read",
      },
    ],
    safetyHistory: [
      {
        id: "safety-individual-1",
        title: "Solo-provider after-hours site check monitored",
        status: "monitoring",
        updatedAt: "Today, 6:10 PM",
      },
    ],
  },
  worker: {
    title: "Worker alerts and assignment notices",
    summary:
      "Stay on top of job offers, customer coordination, and readiness warnings from the worker view of the platform.",
    unreadCount: "5 unread",
    escalationNote:
      "This screen covers the SRS notification inbox requirement for web, while mobile push transport stays a later native concern.",
    items: [
      {
        id: "notif-worker-1",
        title: "Tomorrow's first job was updated",
        detail: "Arrival window shifted to 08:30 and the customer added parking instructions.",
        receivedAt: "4 min ago",
        channel: "push",
        state: "unread",
      },
      {
        id: "notif-worker-2",
        title: "Customer sent a chat message",
        detail: "The customer asked whether shoe covers are required inside the condo.",
        receivedAt: "18 min ago",
        channel: "in-app",
        state: "unread",
      },
      {
        id: "notif-worker-3",
        title: "WHMIS certificate renewal needed",
        detail: "Renew within 3 days to avoid temporary assignment suspension.",
        receivedAt: "2 hrs ago",
        channel: "email",
        state: "action-required",
      },
    ],
    safetyHistory: [
      {
        id: "safety-worker-1",
        title: "Bulky-item movement alert shared with dispatch lead",
        status: "sent",
        updatedAt: "Today, 3:04 PM",
      },
    ],
  },
};

const performanceSnapshots: Record<PortalRole, PerformanceSnapshot> = {
  "provider-company": {
    title: "Service quality, response speed, and trust signals",
    summary:
      "Company operators can monitor the core performance metrics that affect worker allocation, service trust, and client retention.",
    tierLabel: "Verified operating partner",
    metrics: [
      { label: "Average rating", value: "4.8 / 5", tone: "success" },
      { label: "Completed jobs", value: "184", tone: "default" },
      { label: "Completion rate", value: "97%", tone: "success" },
      { label: "Average response time", value: "6 min", tone: "warning" },
    ],
    coachingNotes: [
      "Keep document renewals ahead of expiry so strong service quality is not undermined by avoidable suspensions.",
      "Fast acceptance on urgent jobs remains the easiest way to protect premium corporate accounts.",
    ],
    customerQuotes: [
      {
        id: "quote-company-1",
        customer: "Prairie Legal Group",
        quote: "Teams continue arriving on time and documenting every room clearly.",
        receivedAt: "Apr 18",
      },
      {
        id: "quote-company-2",
        customer: "Lakeside Commercial",
        quote: "Communication is strong, but late-day ETA updates could still improve.",
        receivedAt: "Apr 16",
      },
    ],
    trustSignals: [
      {
        id: "trust-company-1",
        title: "Cancellation pattern stable",
        severity: "healthy",
        note: "Recent cancellation behavior remains below review thresholds.",
      },
      {
        id: "trust-company-2",
        title: "Response-time pressure on urgent jobs",
        severity: "watch",
        note: "Fast same-day response remains the clearest improvement area.",
      },
    ],
  },
  "provider-individual": {
    title: "Provider performance and customer trust",
    summary:
      "See the service quality signals that influence repeat bookings, review health, and provider priority.",
    tierLabel: "Verified solo provider",
    metrics: [
      { label: "Average rating", value: "4.9 / 5", tone: "success" },
      { label: "Completed jobs", value: "62", tone: "default" },
      { label: "Completion rate", value: "98%", tone: "success" },
      { label: "Average response time", value: "4 min", tone: "success" },
    ],
    coachingNotes: [
      "Keep completion notes detailed because customers repeatedly mention strong follow-through in reviews.",
      "Protect this response-time advantage during busy weekends to preserve high placement.",
    ],
    customerQuotes: [
      {
        id: "quote-individual-1",
        customer: "Amelia Ross",
        quote: "Very professional, clear communication, and the after photos were excellent.",
        receivedAt: "Apr 18",
      },
      {
        id: "quote-individual-2",
        customer: "Darren Cole",
        quote: "Fast arrival and very polished completion notes.",
        receivedAt: "Apr 15",
      },
    ],
    trustSignals: [
      {
        id: "trust-individual-1",
        title: "Review quality remains strong",
        severity: "healthy",
        note: "Detailed completion notes continue to support very strong customer outcomes.",
      },
    ],
  },
  worker: {
    title: "Worker performance, rating, and readiness quality",
    summary:
      "Workers can review the quality signals that affect future assignment trust, tier visibility, and coaching needs.",
    tierLabel: "Verified field worker",
    metrics: [
      { label: "Average rating", value: "4.8 / 5", tone: "success" },
      { label: "Completed jobs", value: "27", tone: "default" },
      { label: "Completion rate", value: "96%", tone: "success" },
      { label: "Average response time", value: "8 min", tone: "warning" },
    ],
    coachingNotes: [
      "Uploading before-and-after evidence consistently is your strongest trust signal right now.",
      "Faster acknowledgement of early-morning assignments would improve routing confidence for dispatch.",
    ],
    customerQuotes: [
      {
        id: "quote-worker-1",
        customer: "Mina Patel",
        quote: "Very respectful and the work area looked spotless when the visit ended.",
        receivedAt: "Apr 17",
      },
      {
        id: "quote-worker-2",
        customer: "Jordan Hunt",
        quote: "Great service, though I would have liked a quicker ETA reply before arrival.",
        receivedAt: "Apr 14",
      },
    ],
    trustSignals: [
      {
        id: "trust-worker-1",
        title: "Response-time watch",
        severity: "watch",
        note: "Early-morning acknowledgement is still slightly slower than top-performing workers.",
      },
      {
        id: "trust-worker-2",
        title: "Evidence quality strong",
        severity: "healthy",
        note: "Photo completeness and proof consistency remain high-confidence trust signals.",
      },
    ],
  },
};

function getNotificationsForScenario(
  role: PortalRole,
  controls?: MockControls,
): NotificationsSnapshot {
  const snapshot = structuredClone(notificationsSnapshots[role]);

  if (controls?.scenario === "blocked") {
    snapshot.items.unshift({
      id: `notif-${role}-blocked`,
      title: "Escalated operational alert",
      detail: "Use this state to validate a heavier notification queue during blocked or disrupted flows.",
      receivedAt: "Just now",
      channel: "in-app",
      state: "action-required",
    });
    snapshot.safetyHistory.unshift({
      id: `safety-${role}-blocked`,
      title: "Escalated safety alert requires immediate review",
      status: "monitoring",
      updatedAt: "Just now",
    });
  }

  return snapshot;
}

function getPerformanceForScenario(
  role: PortalRole,
  controls?: MockControls,
): PerformanceSnapshot {
  const snapshot = structuredClone(performanceSnapshots[role]);

  if (controls?.scenario === "risk") {
    snapshot.coachingNotes.unshift(
      "Risk scenario active: review how lower resilience states affect trust, response time, and escalations.",
    );
    snapshot.trustSignals.unshift({
      id: `trust-${role}-risk`,
      title: "Risk scenario anomaly watch",
      severity: "critical",
      note: "Use this to validate how elevated anomaly visibility behaves in the performance workspace.",
    });
  }

  return snapshot;
}

const engagementService: EngagementService = {
  async getNotificationsSnapshot(role, controls) {
    await applyMockLatency(controls);
    maybeThrowMockError(controls, "engagement");
    return getNotificationsForScenario(role, controls);
  },
  async getPerformanceSnapshot(role, controls) {
    await applyMockLatency(controls);
    maybeThrowMockError(controls, "engagement");
    return getPerformanceForScenario(role, controls);
  },
};

export async function getNotificationsSnapshot(
  role: PortalRole,
  controls?: MockControls,
) {
  return engagementService.getNotificationsSnapshot(role, controls);
}

export async function getPerformanceSnapshot(
  role: PortalRole,
  controls?: MockControls,
) {
  return engagementService.getPerformanceSnapshot(role, controls);
}
