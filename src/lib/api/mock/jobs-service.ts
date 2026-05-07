import type { JobsService } from "@/lib/api/contracts/jobs";
import {
  applyMockLatency,
  maybeThrowMockError,
  type MockControls,
} from "@/lib/mock-controls";
import type {
  JobCard,
  JobDetail,
  JobStatus,
  PortalRole,
} from "@/types/portal";

const jobDetails: Record<string, JobDetail> = {
  "job-101": {
    id: "job-101",
    title: "Same-day house cleaning",
    customerName: "Liam Foster",
    serviceType: "Cleaning",
    location: "Stonebridge, Saskatoon",
    scheduledFor: "Today, 11:00 AM",
    status: "available",
    priceLabel: "$240 fixed",
    customerRating: "4.9",
    allocationMode: "direct",
    offerSummary: "Offer expires in 04:12",
    availableUntil: "Respond in 04:12",
    description:
      "Three-bedroom home with pet-hair add-on and kitchen deep clean requested.",
    notes: "Customer asked for the upstairs office to be prioritized before noon.",
    routeLabel: "18 min drive from current service zone",
    routeSuggestions: [
      {
        label: "Preferred route",
        detail: "Use Circle Drive eastbound to avoid downtown school-zone slowdown before noon.",
      },
    ],
    trackingConsent: {
      state: "required",
      note: "Execution tracking begins once the assigned worker starts travel and confirms consent.",
    },
    safetyActions: [
      {
        label: "Safety alert ready",
        status: "ready",
        note: "Escalate only if access, worker safety, or site conditions change materially.",
      },
    ],
    checklist: [
      { label: "Confirm service scope and add-ons", completed: false },
      { label: "Bring pet-safe cleaning products", completed: false },
      { label: "Upload before and after photos", completed: false },
    ],
    timeline: [
      { label: "Offer received", status: "done", timestamp: "10:18 AM" },
      { label: "Awaiting provider decision", status: "current" },
      { label: "Worker assignment", status: "upcoming" },
      { label: "Execution", status: "upcoming" },
    ],
    evidenceItems: [
      {
        label: "Before photos",
        state: "required",
        note: "Capture kitchen, hallway, and bathroom before starting.",
      },
      {
        label: "Completion proof",
        state: "required",
        note: "Upload final photos before closing the job.",
      },
    ],
    executionActions: [
      {
        label: "Accept offer",
        state: "ready",
        note: "Claim the job and confirm the assigned worker.",
      },
      {
        label: "Reject offer",
        state: "ready",
        note: "Use when the service window or staffing does not fit.",
      },
      {
        label: "Prepare worker assignment",
        state: "blocked",
        note: "Available once the offer is accepted.",
      },
    ],
    customerActions: [
      {
        label: "Message customer",
        detail: "Use the job-linked thread to confirm priority rooms and arrival.",
      },
      {
        label: "Call customer",
        detail: "Escalate only if access or timing changes become urgent.",
      },
    ],
    bidActivity: [],
    settlementNote:
      "Settlement cannot begin until completion proof and customer confirmation are both in place.",
    candidateWorkers: [
      {
        id: "worker-1",
        name: "Ava Martinez",
        rating: "4.9",
        availability: "Available now",
        distanceLabel: "12 min away",
      },
      {
        id: "worker-2",
        name: "Marcus Reed",
        rating: "4.8",
        availability: "Available in 25 min",
        distanceLabel: "18 min away",
      },
    ],
  },
  "job-102": {
    id: "job-102",
    title: "Premium SUV detailing",
    customerName: "Chloe Bennett",
    serviceType: "Car Detailing",
    location: "Rosewood, Saskatoon",
    scheduledFor: "Today, 2:30 PM",
    status: "available",
    priceLabel: "$185 fixed",
    customerRating: "5.0",
    allocationMode: "bidding",
    offerSummary: "Bidding closes in 09:45",
    availableUntil: "Respond in 09:45",
    description: "Exterior wash, wax finish, and full interior shampoo package.",
    notes: "Customer prefers text updates before arrival.",
    routeLabel: "22 min drive from downtown staging",
    routeSuggestions: [
      {
        label: "Bid-aware route note",
        detail: "Use this route estimate to keep the ETA in your bid realistic for the customer.",
      },
    ],
    trackingConsent: {
      state: "required",
      note: "Tracking remains inactive until the bid is accepted and the worker begins travel.",
    },
    safetyActions: [
      {
        label: "Safety alert ready",
        status: "ready",
        note: "Use only if access or site conditions create a real safety concern.",
      },
    ],
    checklist: [
      { label: "Confirm mobile water access", completed: false },
      { label: "Prepare premium wax kit", completed: false },
      { label: "Photograph interior condition", completed: false },
    ],
    timeline: [
      { label: "Open bid posted", status: "done", timestamp: "9:42 AM" },
      { label: "Bids being submitted", status: "current" },
      { label: "Customer selection", status: "upcoming" },
      { label: "Execution", status: "upcoming" },
    ],
    evidenceItems: [
      {
        label: "Exterior condition photos",
        state: "required",
        note: "Capture all four corners before washing.",
      },
    ],
    executionActions: [
      {
        label: "Submit bid",
        state: "ready",
        note: "Send price, ETA, and a short note before the window closes.",
      },
      {
        label: "Modify bid",
        state: "active",
        note: "You can revise your price or duration while the bid is still open.",
      },
      {
        label: "Start execution",
        state: "blocked",
        note: "Execution unlocks only if the customer accepts the bid.",
      },
    ],
    customerActions: [
      {
        label: "Message customer",
        detail: "Clarify garage access and arrival expectations before bidding.",
      },
    ],
    bidActivity: [
      {
        id: "bid-102-1",
        amountLabel: "$178",
        durationLabel: "2 hr 15 min",
        status: "pending",
        note: "Includes premium wax and interior shampoo.",
        updatedAt: "Updated 6 min ago",
      },
      {
        id: "bid-102-2",
        amountLabel: "$182",
        durationLabel: "2 hr 30 min",
        status: "draft",
        note: "Alternative if water access becomes limited.",
        updatedAt: "Saved just now",
      },
    ],
    settlementNote:
      "Bid-based jobs still follow the same completion proof and settlement-preparation flow once selected.",
    candidateWorkers: [
      {
        id: "worker-3",
        name: "Noah Chen",
        rating: "4.7",
        availability: "Available now",
        distanceLabel: "9 min away",
      },
    ],
  },
  "job-201": {
    id: "job-201",
    title: "Recurring office cleaning",
    customerName: "Prairie Legal Group",
    serviceType: "Commercial Cleaning",
    location: "Downtown Saskatoon",
    scheduledFor: "Tomorrow, 6:00 AM",
    status: "assigned",
    priceLabel: "$420 weekly",
    customerRating: "4.8",
    allocationMode: "direct",
    offerSummary: "Assigned to Ava Martinez",
    assignedWorker: "Ava Martinez",
    description: "Weekly pre-opening office clean across two floors.",
    notes: "Side entrance access code is attached in the customer notes.",
    routeLabel: "15 min drive from current team zone",
    routeSuggestions: [
      {
        label: "Pre-opening route",
        detail: "Arrival before 5:55 AM keeps the opener window on schedule and avoids downtown congestion.",
      },
    ],
    trackingConsent: {
      state: "granted",
      note: "Tracking can activate once the assigned worker leaves for the site.",
    },
    safetyActions: [
      {
        label: "Safety monitoring",
        status: "monitoring",
        note: "Overnight and early-morning work should keep a monitored escalation path ready.",
      },
    ],
    checklist: [
      { label: "Confirm janitorial keys are ready", completed: true },
      { label: "Assign backup opener", completed: false },
      { label: "Verify consumable restock list", completed: false },
    ],
    timeline: [
      { label: "Assigned", status: "done", timestamp: "Yesterday" },
      { label: "Upcoming", status: "current" },
      { label: "In progress", status: "upcoming" },
      { label: "Completed", status: "upcoming" },
    ],
    evidenceItems: [
      {
        label: "Entry checklist",
        state: "pending-review",
        note: "Supervisor needs to confirm restock count before execution.",
      },
    ],
    executionActions: [
      {
        label: "Confirm assignment",
        state: "complete",
        note: "Worker already selected and scheduled.",
      },
      {
        label: "Share arrival update",
        state: "ready",
        note: "Use the job thread to confirm the final opener ETA.",
      },
      {
        label: "Start execution",
        state: "blocked",
        note: "Unlocks when the worker marks en route.",
      },
    ],
    customerActions: [
      {
        label: "Message customer",
        detail: "Confirm opener timing and any access-code changes.",
      },
    ],
    bidActivity: [],
    settlementNote:
      "Recurring commercial work still requires proof, final notes, and customer acceptance before settlement.",
    candidateWorkers: [
      {
        id: "worker-1",
        name: "Ava Martinez",
        rating: "4.9",
        availability: "Assigned",
        distanceLabel: "15 min away",
      },
    ],
  },
  "job-202": {
    id: "job-202",
    title: "Priority hauling pickup",
    customerName: "Miles Carter",
    serviceType: "Logistics",
    location: "Brighton, Saskatoon",
    scheduledFor: "Today, 4:00 PM",
    status: "upcoming",
    priceLabel: "$310 bid accepted",
    customerRating: "4.7",
    allocationMode: "bidding",
    offerSummary: "Winning bid selected at 9:05 AM",
    assignedWorker: "Marcus Reed",
    description: "Pickup and haul unwanted furniture from a garage and basement.",
    notes: "Needs two movers for basement couch. Customer can assist with garage items.",
    routeLabel: "28 min drive in light traffic",
    routeSuggestions: [
      {
        label: "Lift-gate route",
        detail: "Take the wider Brighton access road to keep the truck approach and unload safer.",
      },
    ],
    trackingConsent: {
      state: "granted",
      note: "Travel tracking can begin when the hauling crew marks en route.",
    },
    safetyActions: [
      {
        label: "Safety alert ready",
        status: "ready",
        note: "Use if bulky-item movement, stairs, or customer access creates a field risk.",
      },
    ],
    checklist: [
      { label: "Confirm second mover coverage", completed: true },
      { label: "Check truck lift gate", completed: true },
      { label: "Review disposal destination", completed: false },
    ],
    timeline: [
      { label: "Bid accepted", status: "done", timestamp: "Today, 9:05 AM" },
      { label: "Upcoming", status: "current" },
      { label: "In progress", status: "upcoming" },
      { label: "Completed", status: "upcoming" },
    ],
    evidenceItems: [
      {
        label: "Pickup photos",
        state: "required",
        note: "Capture large items before loading.",
      },
    ],
    executionActions: [
      {
        label: "Bid accepted",
        state: "complete",
        note: "The winning offer is locked in and ready for crew coordination.",
      },
      {
        label: "Mark en route",
        state: "ready",
        note: "Use this as the first live execution step.",
      },
      {
        label: "Complete job",
        state: "blocked",
        note: "Available after arrival, load confirmation, and proof capture.",
      },
    ],
    customerActions: [
      {
        label: "Message customer",
        detail: "Share crew timing and confirm the staircase access note.",
      },
      {
        label: "Call customer",
        detail: "Use if access or loading changes require quick coordination.",
      },
    ],
    bidActivity: [
      {
        id: "bid-202-1",
        amountLabel: "$310",
        durationLabel: "2 hr 45 min",
        status: "accepted",
        note: "Winning bid included a second mover for basement handling.",
        updatedAt: "Accepted 9:05 AM",
      },
      {
        id: "bid-202-2",
        amountLabel: "$298",
        durationLabel: "3 hr 10 min",
        status: "rejected",
        note: "Lower cost but slower completion window.",
        updatedAt: "Rejected 9:05 AM",
      },
    ],
    settlementNote:
      "Settlement moves only after completion proof and the customer has had a chance to confirm the haul was finished correctly.",
    candidateWorkers: [
      {
        id: "worker-2",
        name: "Marcus Reed",
        rating: "4.8",
        availability: "Assigned",
        distanceLabel: "28 min away",
      },
    ],
  },
  "job-301": {
    id: "job-301",
    title: "Apartment turnover clean",
    customerName: "Riverfront Rentals",
    serviceType: "Cleaning",
    location: "Nutana, Saskatoon",
    scheduledFor: "Today, 1:15 PM",
    status: "in-progress",
    priceLabel: "$210 fixed",
    customerRating: "4.9",
    allocationMode: "direct",
    offerSummary: "Execution in progress",
    assignedWorker: "You",
    description: "Vacant two-bedroom apartment turnover with appliance add-ons.",
    notes: "Leasing team needs a completion note before 4:00 PM.",
    routeLabel: "On site",
    routeSuggestions: [
      {
        label: "Next-stop suggestion",
        detail: "If this finishes before 3:00 PM, a westbound cleanup route keeps the next assignment closest.",
      },
    ],
    trackingConsent: {
      state: "granted",
      note: "Tracking is active during the current in-progress window and should pause automatically when the job closes.",
    },
    safetyActions: [
      {
        label: "Safety monitoring active",
        status: "monitoring",
        note: "The worker can escalate to operations if site conditions become unsafe during completion.",
      },
    ],
    timerLabel: "1 hr 12 min elapsed",
    checklist: [
      { label: "Before photos captured", completed: true },
      { label: "Kitchen deep clean completed", completed: true },
      { label: "Final appliance wipe-down", completed: false },
      { label: "Upload after photos", completed: false },
    ],
    timeline: [
      { label: "Assigned", status: "done", timestamp: "Yesterday" },
      { label: "Arrived", status: "done", timestamp: "1:11 PM" },
      { label: "In progress", status: "current", timestamp: "1:15 PM" },
      { label: "Completed", status: "upcoming" },
    ],
    evidenceItems: [
      {
        label: "Before photos",
        state: "uploaded",
        note: "Kitchen, bath, and living room uploaded.",
      },
      {
        label: "After photos",
        state: "required",
        note: "Pending final living room and kitchen shots.",
      },
    ],
    executionActions: [
      {
        label: "Mark en route",
        state: "complete",
        note: "Travel and arrival are already recorded.",
      },
      {
        label: "Update progress",
        state: "active",
        note: "Use this to share milestone updates while the job is live.",
      },
      {
        label: "Mark completed",
        state: "ready",
        note: "Unlock when after photos and final notes are ready.",
      },
    ],
    customerActions: [
      {
        label: "Message customer",
        detail: "Send the final completion note before 4:00 PM.",
      },
      {
        label: "Call customer",
        detail: "Use if the leasing handoff timing changes materially.",
      },
    ],
    bidActivity: [],
    settlementNote:
      "Completion should trigger customer confirmation first. If the customer does not respond later, the backend can auto-confirm during real implementation.",
    candidateWorkers: [],
  },
  "job-401": {
    id: "job-401",
    title: "Weekly lawn maintenance",
    customerName: "Evelyn Scott",
    serviceType: "Lawn Care",
    location: "Evergreen, Saskatoon",
    scheduledFor: "Yesterday, 3:30 PM",
    status: "completed",
    priceLabel: "$120 fixed",
    customerRating: "5.0",
    allocationMode: "direct",
    offerSummary: "Closed and ready for settlement review",
    assignedWorker: "Noah Chen",
    description: "Routine mow, trim, and front curb cleanup.",
    notes: "Customer tipped in app and requested recurring scheduling.",
    routeLabel: "Completed",
    routeSuggestions: [
      {
        label: "Completed route log",
        detail: "Route guidance is now historical only and should not continue tracking after completion.",
      },
    ],
    trackingConsent: {
      state: "paused",
      note: "Tracking is paused because the job is complete and no further location updates should continue.",
    },
    safetyActions: [
      {
        label: "Safety history available",
        status: "monitoring",
        note: "No active alert is open, but the escalation log remains reviewable.",
      },
    ],
    timerLabel: "39 min total execution time",
    checklist: [
      { label: "Before photos captured", completed: true },
      { label: "Yard waste bagged", completed: true },
      { label: "After photos uploaded", completed: true },
    ],
    timeline: [
      { label: "Assigned", status: "done", timestamp: "Yesterday" },
      { label: "In progress", status: "done", timestamp: "3:28 PM" },
      { label: "Completed", status: "done", timestamp: "4:07 PM" },
    ],
    evidenceItems: [
      {
        label: "Completion proof",
        state: "uploaded",
        note: "All required photos and notes were submitted.",
      },
    ],
    executionActions: [
      {
        label: "Execution complete",
        state: "complete",
        note: "All proof and notes are already in place.",
      },
      {
        label: "Await customer confirmation",
        state: "active",
        note: "Settlement is staged until the confirmation window closes.",
      },
    ],
    customerActions: [
      {
        label: "Message customer",
        detail: "Use only for follow-up or recurring scheduling context.",
      },
    ],
    bidActivity: [],
    settlementNote:
      "This job is complete, and the remaining state is customer confirmation followed by payout release.",
    candidateWorkers: [],
  },
};

type RoleJobRegistry = {
  available: JobDetail[];
  bidding: JobDetail[];
  assigned: JobDetail[];
  upcoming: JobDetail[];
  inProgress: JobDetail[];
  completed: JobDetail[];
};

const jobsByRole: Record<PortalRole, RoleJobRegistry> = {
  "provider-company": {
    available: [jobDetails["job-101"]],
    bidding: [jobDetails["job-102"]],
    assigned: [jobDetails["job-201"]],
    upcoming: [jobDetails["job-202"]],
    inProgress: [jobDetails["job-301"]],
    completed: [jobDetails["job-401"]],
  },
  "provider-individual": {
    available: [],
    bidding: [jobDetails["job-102"]],
    assigned: [],
    upcoming: [jobDetails["job-202"]],
    inProgress: [jobDetails["job-301"]],
    completed: [jobDetails["job-401"]],
  },
  worker: {
    available: [],
    bidding: [],
    assigned: [jobDetails["job-202"]],
    upcoming: [],
    inProgress: [jobDetails["job-301"]],
    completed: [jobDetails["job-401"]],
  },
};

const statusLabels: Record<JobStatus, string> = {
  available: "Available",
  assigned: "Assigned",
  upcoming: "Upcoming",
  "in-progress": "In Progress",
  completed: "Completed",
};

function getRegistryForScenario(
  role: PortalRole,
  controls?: MockControls,
): RoleJobRegistry {
  const registry = structuredClone(jobsByRole[role]);

  if (controls?.scenario === "risk" && registry.available[0]) {
    registry.available[0].availableUntil = "Respond in 01:08";
    registry.available[0].offerSummary = "Offer expires in 01:08";
  }

  if (controls?.scenario === "risk" && registry.bidding[0]) {
    registry.bidding[0].bidActivity.unshift({
      id: "bid-risk",
      amountLabel: "$190",
      durationLabel: "2 hr 20 min",
      status: "pending",
      note: "Risk scenario adds a competing bid for tighter decision pressure.",
      updatedAt: "Updated 2 min ago",
    });
  }

  if (controls?.scenario === "blocked" && registry.inProgress[0]) {
    registry.inProgress[0].evidenceItems.unshift({
      label: "Completion blocked",
      state: "pending-review",
      note: "Dispatch is waiting on updated proof before the job can be closed.",
    });
    registry.inProgress[0].executionActions[2] = {
      label: "Mark completed",
      state: "blocked",
      note: "Completion remains locked until the missing proof is uploaded.",
    };
    registry.inProgress[0].safetyActions[0] = {
      label: "Safety escalation active",
      status: "escalated",
      note: "Blocked scenario simulates a live field escalation requiring operational oversight.",
    };
  }

  return registry;
}

function toCard(detail: JobDetail): JobCard {
  return {
    id: detail.id,
    title: detail.title,
    customerName: detail.customerName,
    serviceType: detail.serviceType,
    location: detail.location,
    scheduledFor: detail.scheduledFor,
    status: detail.status,
    priceLabel: detail.priceLabel,
    customerRating: detail.customerRating,
    allocationMode: detail.allocationMode,
    offerSummary: detail.offerSummary,
    availableUntil: detail.availableUntil,
    assignedWorker: detail.assignedWorker,
  };
}

const jobsService: JobsService = {
  async getJobsSnapshot(role, controls) {
    await applyMockLatency(controls);
    maybeThrowMockError(controls, "jobs");
    const snapshot = getRegistryForScenario(role, controls);
    return {
      available: snapshot.available.map(toCard),
      bidding: snapshot.bidding.map(toCard),
      assigned: snapshot.assigned.map(toCard),
      upcoming: snapshot.upcoming.map(toCard),
      inProgress: snapshot.inProgress.map(toCard),
      completed: snapshot.completed.map(toCard),
    };
  },
  async getJobById(role, jobId, controls) {
    await applyMockLatency(controls);
    maybeThrowMockError(controls, "jobs");
    const snapshot = getRegistryForScenario(role, controls);
    const allJobs = [
      ...snapshot.available,
      ...snapshot.bidding,
      ...snapshot.assigned,
      ...snapshot.upcoming,
      ...snapshot.inProgress,
      ...snapshot.completed,
    ];

    return allJobs.find((job) => job.id === jobId) ?? null;
  },
  getStatusLabel(status) {
    return statusLabels[status];
  },
};

export async function getJobsSnapshot(
  role: PortalRole,
  controls?: MockControls,
) {
  return jobsService.getJobsSnapshot(role, controls);
}

export async function getJobById(
  role: PortalRole,
  jobId: string,
  controls?: MockControls,
) {
  return jobsService.getJobById(role, jobId, controls);
}

export function getStatusLabel(status: JobStatus) {
  return jobsService.getStatusLabel(status);
}
