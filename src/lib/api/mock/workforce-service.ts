import type { WorkforceService } from "@/lib/api/contracts/workforce";
import {
  applyMockLatency,
  maybeThrowMockError,
  type MockControls,
} from "@/lib/mock-controls";
import type {
  PortalRole,
  ScheduleSnapshot,
  TeamSnapshot,
  WorkerDetail,
} from "@/types/portal";

const scheduleSnapshots: Record<PortalRole, ScheduleSnapshot> = {
  "provider-company": {
    mode: "team",
    title: "Team coverage and availability",
    summary:
      "Balance accepted jobs with worker capacity, blackout dates, and the shifts that need intervention before dispatch tightens.",
    availability: [
      { day: "Monday", hours: "6:00 AM - 6:00 PM", coverage: "full" },
      { day: "Tuesday", hours: "6:00 AM - 4:00 PM", coverage: "partial" },
      { day: "Wednesday", hours: "6:00 AM - 6:00 PM", coverage: "full" },
      { day: "Thursday", hours: "7:30 AM - 3:00 PM", coverage: "partial" },
      { day: "Friday", hours: "6:00 AM - 2:00 PM", coverage: "tight" as never },
    ].map((item) => ({
      ...item,
      coverage:
        item.day === "Friday"
          ? "partial"
          : (item.coverage as "open" | "partial" | "full" | "unavailable"),
    })),
    editableAvailability: [
      { day: "Monday", start: "06:00 AM", end: "06:00 PM", state: "provider-assigned" },
      { day: "Tuesday", start: "06:00 AM", end: "04:00 PM", state: "provider-assigned" },
      { day: "Wednesday", start: "06:00 AM", end: "06:00 PM", state: "provider-assigned" },
      { day: "Thursday", start: "07:30 AM", end: "03:00 PM", state: "provider-assigned" },
      { day: "Friday", start: "06:00 AM", end: "02:00 PM", state: "provider-assigned" },
    ],
    blackoutDates: [
      { date: "Apr 22", reason: "Fleet maintenance window" },
      { date: "Apr 25", reason: "Team training half-day" },
    ],
    teamCoverage: [
      { day: "Today", booked: 14, available: 4, risk: "tight" },
      { day: "Tomorrow", booked: 10, available: 6, risk: "healthy" },
      { day: "Friday", booked: 16, available: 2, risk: "critical" },
    ],
    overrideNote:
      "Company providers can assign coverage directly and override personal worker preferences where operations require it.",
    policyNotes: [
      "Assigned team shifts take precedence over open personal drafts.",
      "Blackout windows should be set before dispatch opens same-day offers.",
    ],
  },
  "provider-individual": {
    mode: "personal",
    title: "Your weekly availability",
    summary:
      "Manage your personal working hours, blackout dates, and the upcoming windows that affect bookings and route planning.",
    availability: [
      { day: "Monday", hours: "8:00 AM - 5:00 PM", coverage: "full" },
      { day: "Tuesday", hours: "8:00 AM - 2:00 PM", coverage: "partial" },
      { day: "Wednesday", hours: "Unavailable", coverage: "unavailable" },
      { day: "Thursday", hours: "9:00 AM - 5:00 PM", coverage: "full" },
      { day: "Friday", hours: "8:00 AM - 1:00 PM", coverage: "partial" },
    ],
    editableAvailability: [
      { day: "Monday", start: "08:00 AM", end: "05:00 PM", state: "editable" },
      { day: "Tuesday", start: "08:00 AM", end: "02:00 PM", state: "editable" },
      { day: "Wednesday", start: "Unavailable", end: "-", state: "locked" },
      { day: "Thursday", start: "09:00 AM", end: "05:00 PM", state: "editable" },
      { day: "Friday", start: "08:00 AM", end: "01:00 PM", state: "editable" },
    ],
    blackoutDates: [{ date: "Apr 24", reason: "Insurance office appointment" }],
    teamCoverage: [],
    policyNotes: [
      "Solo providers own both weekly hours and exception-date management.",
      "Availability edits should happen before accepting long-route or stacked appointments.",
    ],
  },
  worker: {
    mode: "personal",
    title: "Your shift and route availability",
    summary:
      "Keep your personal availability accurate so dispatch, assignments, and route timing stay realistic throughout the week.",
    availability: [
      { day: "Monday", hours: "7:00 AM - 4:00 PM", coverage: "full" },
      { day: "Tuesday", hours: "7:00 AM - 4:00 PM", coverage: "full" },
      { day: "Wednesday", hours: "10:00 AM - 4:00 PM", coverage: "partial" },
      { day: "Thursday", hours: "Unavailable", coverage: "unavailable" },
      { day: "Friday", hours: "7:00 AM - 1:00 PM", coverage: "partial" },
    ],
    editableAvailability: [
      { day: "Monday", start: "07:00 AM", end: "04:00 PM", state: "editable" },
      { day: "Tuesday", start: "07:00 AM", end: "04:00 PM", state: "editable" },
      { day: "Wednesday", start: "10:00 AM", end: "04:00 PM", state: "editable" },
      { day: "Thursday", start: "Unavailable", end: "-", state: "locked" },
      { day: "Friday", start: "07:00 AM", end: "01:00 PM", state: "editable" },
    ],
    blackoutDates: [{ date: "Apr 23", reason: "WHMIS renewal appointment" }],
    teamCoverage: [],
    overrideNote:
      "Workers can update personal availability here, but provider-assigned shifts may still narrow the actual dispatch window later.",
    policyNotes: [
      "Use blackout dates for training, compliance, or personal appointments.",
      "Dispatch uses this availability first before surfacing new offers.",
    ],
  },
};

const companyMembers: WorkerDetail[] = [
  {
    id: "worker-1",
    name: "Ava Martinez",
    roleLabel: "Senior Cleaner",
    status: "active",
    rating: "4.9",
    nextShift: "Today, 2:30 PM",
    certificationsLabel: "WHMIS, insured",
    availabilitySummary: "Available now, hard stop at 6:00 PM",
    notes:
      "Best suited for premium cleaning packages and first-call reassignment coverage.",
    certifications: ["WHMIS 2026", "Bonded and insured", "Deep clean specialist"],
    recentAssignments: [
      { jobTitle: "Recurring office cleaning", when: "Tomorrow, 6:00 AM", status: "upcoming" },
      { jobTitle: "Same-day house cleaning", when: "Today, 11:00 AM", status: "active" },
      { jobTitle: "Apartment turnover clean", when: "Yesterday", status: "completed" },
    ],
  },
  {
    id: "worker-2",
    name: "Marcus Reed",
    roleLabel: "Hauling Lead",
    status: "pending-docs",
    rating: "4.8",
    nextShift: "Today, 4:00 PM",
    certificationsLabel: "Vehicle docs pending",
    availabilitySummary: "Available after 3:30 PM once truck inspection clears",
    notes:
      "Pending truck insurance upload. Keep him out of auto-assignment until compliance clears.",
    certifications: ["Driver abstract 2026", "Lift-gate handling", "Truck insurance pending"],
    recentAssignments: [
      { jobTitle: "Priority hauling pickup", when: "Today, 4:00 PM", status: "upcoming" },
      { jobTitle: "Warehouse disposal run", when: "Yesterday", status: "completed" },
    ],
  },
  {
    id: "worker-3",
    name: "Noah Chen",
    roleLabel: "Detailing Specialist",
    status: "unavailable",
    rating: "4.7",
    nextShift: "Tomorrow, 9:00 AM",
    certificationsLabel: "Detailing cert current",
    availabilitySummary: "Unavailable today due to equipment maintenance",
    notes:
      "Back tomorrow morning. Mobile detailing kit is currently in service.",
    certifications: ["Interior detailing cert", "Paint-safe handling"],
    recentAssignments: [
      { jobTitle: "Premium SUV detailing", when: "Tomorrow, 9:00 AM", status: "upcoming" },
      { jobTitle: "Weekly lawn maintenance", when: "Yesterday", status: "completed" },
    ],
  },
];

const teamSnapshots: Record<PortalRole, TeamSnapshot> = {
  "provider-company": {
    title: "Team roster and assignment readiness",
    summary:
      "Review worker status, upcoming shifts, and compliance readiness before assigning jobs or widening coverage.",
    invitationBanner:
      "Invitation flow ready for Phase 4: add a worker, collect docs, then open them to dispatch.",
    members: companyMembers.map(
      ({ id, name, roleLabel, status, rating, nextShift, certificationsLabel }) => ({
        id,
        name,
        roleLabel,
        status,
        rating,
        nextShift,
        certificationsLabel,
      }),
    ),
  },
  "provider-individual": {
    title: "Solo provider mode",
    summary:
      "You are operating without a worker roster, so capacity is managed entirely through your own availability.",
    invitationBanner:
      "Team management is hidden from navigation in solo mode and can be introduced later if your provider model expands.",
    members: [],
  },
  worker: {
    title: "Worker access",
    summary:
      "Worker accounts do not manage roster assignments, but can still view their own schedule and execution workload.",
    invitationBanner: "Roster management remains restricted to company providers.",
    members: [],
  },
};

function getScheduleForScenario(
  role: PortalRole,
  controls?: MockControls,
): ScheduleSnapshot {
  const snapshot = structuredClone(scheduleSnapshots[role]);

  if (controls?.scenario === "risk" && snapshot.teamCoverage[0]) {
    snapshot.teamCoverage[0].risk = "critical";
  }

  if (controls?.scenario === "blocked") {
    snapshot.blackoutDates.unshift({
      date: "Immediate",
      reason: "Coverage restricted by unresolved compliance blockers.",
    });
    if (snapshot.editableAvailability[0]) {
      snapshot.editableAvailability[0].state = "locked";
    }
  }

  return snapshot;
}

function getTeamForScenario(
  role: PortalRole,
  controls?: MockControls,
): TeamSnapshot {
  const snapshot = structuredClone(teamSnapshots[role]);

  if (controls?.scenario === "blocked" && snapshot.members[0]) {
    snapshot.members[0].status = "suspended";
  }

  return snapshot;
}

const workforceService: WorkforceService = {
  async getScheduleSnapshot(role, controls) {
    await applyMockLatency(controls);
    maybeThrowMockError(controls, "workforce");
    return getScheduleForScenario(role, controls);
  },
  async getTeamSnapshot(role, controls) {
    await applyMockLatency(controls);
    maybeThrowMockError(controls, "workforce");
    return getTeamForScenario(role, controls);
  },
  async getWorkerById(role, workerId, controls) {
    await applyMockLatency(controls);
    maybeThrowMockError(controls, "workforce");
    if (role !== "provider-company") {
      return null;
    }
    return companyMembers.find((member) => member.id === workerId) ?? null;
  },
};

export async function getScheduleSnapshot(
  role: PortalRole,
  controls?: MockControls,
) {
  return workforceService.getScheduleSnapshot(role, controls);
}

export async function getTeamSnapshot(
  role: PortalRole,
  controls?: MockControls,
) {
  return workforceService.getTeamSnapshot(role, controls);
}

export async function getWorkerById(
  role: PortalRole,
  workerId: string,
  controls?: MockControls,
) {
  return workforceService.getWorkerById(role, workerId, controls);
}
