import type { OverviewService } from "@/lib/api/contracts/overview";
import {
  applyMockLatency,
  maybeThrowMockError,
  type MockControls,
} from "@/lib/mock-controls";
import type { OverviewSnapshot, PortalRole } from "@/types/portal";

const snapshots: Record<PortalRole, OverviewSnapshot> = {
  "provider-company": {
    heading: "Company operations at a glance",
    subheading:
      "Track team readiness, active jobs, and the money or compliance risks that need attention first.",
    kpis: [
      { label: "Active Workers", value: "12", tone: "success" },
      { label: "Jobs Today", value: "18" },
      { label: "Payout Ready", value: "$4,820" },
    ],
    alerts: [
      {
        title: "Insurance expiry approaching",
        description: "Two workers need updated certificates within 6 days.",
        tone: "warning",
      },
      {
        title: "Payouts on hold",
        description:
          "Connect the RBC settlement account to release 3 pending transfers.",
        tone: "blocked",
      },
    ],
    pendingActions: [
      {
        title: "Review worker document expiries",
        owner: "Compliance desk",
        dueLabel: "Due in 6 days",
        tone: "warning",
      },
      {
        title: "Approve reassignment fallback rules",
        owner: "Operations lead",
        dueLabel: "Due today",
        tone: "blocked",
      },
      {
        title: "Confirm Friday payout batch",
        owner: "Finance admin",
        dueLabel: "Due tomorrow",
        tone: "success",
      },
    ],
    recentActivity: [
      {
        title: "North Saskatoon cleaning job assigned",
        timestamp: "8 minutes ago",
        description:
          "Ava M. was assigned after Marcus declined due to schedule overlap.",
      },
      {
        title: "Two workers marked available",
        timestamp: "24 minutes ago",
        description: "Crew B is now open for same-day detailing bookings.",
      },
      {
        title: "Payout batch moved to hold",
        timestamp: "1 hour ago",
        description:
          "Bank verification is required before the next disbursement can clear.",
      },
    ],
  },
  "provider-individual": {
    heading: "Your provider workspace",
    subheading:
      "Stay ahead of today's jobs, your weekly schedule, and any verification or payout blockers.",
    kpis: [
      { label: "Jobs Today", value: "5" },
      { label: "Acceptance Rate", value: "96%", tone: "success" },
      { label: "Payout Ready", value: "$860" },
    ],
    alerts: [
      {
        title: "Verification pending",
        description: "Your business insurance resubmission is under review.",
        tone: "warning",
      },
    ],
    pendingActions: [
      {
        title: "Upload updated liability insurance",
        owner: "You",
        dueLabel: "Due in 2 days",
        tone: "warning",
      },
      {
        title: "Review tomorrow's route stack",
        owner: "You",
        dueLabel: "Due tonight",
        tone: "success",
      },
    ],
    recentActivity: [
      {
        title: "Lawn care booking accepted",
        timestamp: "12 minutes ago",
        description:
          "You accepted a same-day recurring yard cleanup in Stonebridge.",
      },
      {
        title: "Customer left a 5-star review",
        timestamp: "1 hour ago",
        description:
          "Your punctual arrival and photo proof were called out positively.",
      },
    ],
  },
  worker: {
    heading: "Your day in the field",
    subheading:
      "See assigned jobs, schedule expectations, and the documents that could block upcoming work.",
    kpis: [
      { label: "Assigned Jobs", value: "4" },
      { label: "Next Arrival", value: "09:30" },
      { label: "Completion Rate", value: "98%", tone: "success" },
    ],
    alerts: [
      {
        title: "Certification expires soon",
        description:
          "Upload an updated WHMIS certificate before next Monday.",
        tone: "warning",
      },
    ],
    pendingActions: [
      {
        title: "Confirm tomorrow's first arrival window",
        owner: "You",
        dueLabel: "Due tonight",
        tone: "warning",
      },
      {
        title: "Finish uploading after photos",
        owner: "You",
        dueLabel: "Due in 30 minutes",
        tone: "blocked",
      },
    ],
    recentActivity: [
      {
        title: "Morning detailing job completed",
        timestamp: "18 minutes ago",
        description: "Before and after photos were uploaded successfully.",
      },
      {
        title: "Schedule updated by company admin",
        timestamp: "45 minutes ago",
        description: "A midday hauling job was added to your route.",
      },
      {
        title: "Document reminder triggered",
        timestamp: "2 hours ago",
        description:
          "Your WHMIS certificate renewal notice was sent to email and push.",
      },
    ],
  },
};

function getSnapshotForScenario(
  role: PortalRole,
  controls?: MockControls,
): OverviewSnapshot {
  const snapshot = structuredClone(snapshots[role]);

  if (controls?.scenario === "risk") {
    snapshot.alerts.unshift({
      title: "Reassignment pressure rising",
      description:
        "Two afternoon jobs will need manual intervention if coverage does not improve in the next hour.",
      tone: "warning",
    });
  }

  if (controls?.scenario === "blocked") {
    snapshot.alerts.unshift({
      title: "Compliance lock triggered",
      description:
        "One or more blocked records are preventing normal dispatch and payout flows.",
      tone: "blocked",
    });
    snapshot.pendingActions.unshift({
      title: "Resolve blocked operational records",
      owner: role === "worker" ? "Provider account" : "Operations and compliance",
      dueLabel: "Immediate",
      tone: "blocked",
    });
  }

  return snapshot;
}

const overviewService: OverviewService = {
  async getOverviewSnapshot(role, controls) {
    await applyMockLatency(controls);
    maybeThrowMockError(controls, "overview");
    return getSnapshotForScenario(role, controls);
  },
};

export async function getOverviewSnapshot(
  role: PortalRole,
  controls?: MockControls,
) {
  return overviewService.getOverviewSnapshot(role, controls);
}
