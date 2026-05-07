import type { ComplianceService } from "@/lib/api/contracts/compliance";
import {
  applyMockLatency,
  maybeThrowMockError,
  type MockControls,
} from "@/lib/mock-controls";
import type {
  DocumentsSnapshot,
  EarningsSnapshot,
  IssuesSnapshot,
  PortalRole,
} from "@/types/portal";

const earningsSnapshots: Record<PortalRole, EarningsSnapshot> = {
  "provider-company": {
    title: "Revenue, payout, and hold visibility",
    summary:
      "Track commission impact, blocked transfers, and the transactions that need action before the next payout cycle.",
    summaryCards: [
      { label: "Payout Ready", value: "$4,820", tone: "success" },
      { label: "Held Transfers", value: "$1,240", tone: "blocked" },
      { label: "Platform Fees", value: "$910", tone: "warning" },
    ],
    payoutStatus: {
      state: "on-hold",
      label: "Transfers on hold",
      note: "Reconnect the RBC settlement account to release this week's payout batch.",
    },
    payoutRequest: {
      label: "Payout request paused",
      note: "New payout requests stay blocked until the business settlement account is repaired.",
      minimumAmount: "$250 minimum",
      feeNote: "$4.50 transfer fee outside the normal weekly batch",
    },
    bankAccount: {
      ownerLabel: "Servygo Home Services Ltd.",
      institutionLabel: "RBC business settlement",
      accountMask: "**** 4812",
      status: "needs-update",
    },
    earningsBreakdown: [
      {
        label: "Cleared service revenue",
        amountLabel: "$4,820",
        note: "Completed work already ready for transfer once the bank connection is repaired.",
      },
      {
        label: "Held behind payout blocker",
        amountLabel: "$1,240",
        note: "Value already earned but currently paused by the payout-account issue.",
      },
      {
        label: "Platform and transfer fees",
        amountLabel: "$910",
        note: "Combined commission and operational payout deductions in the current period.",
      },
    ],
    transactions: [
      {
        id: "txn-1",
        title: "Prairie Legal Group weekly clean",
        date: "Apr 18",
        amountLabel: "$420",
        status: "held",
      },
      {
        id: "txn-2",
        title: "Same-day house cleaning",
        date: "Apr 18",
        amountLabel: "$240",
        status: "processing",
      },
      {
        id: "txn-3",
        title: "Weekly lawn maintenance",
        date: "Apr 17",
        amountLabel: "$120",
        status: "paid",
      },
    ],
  },
  "provider-individual": {
    title: "Your earnings and payout state",
    summary:
      "Review what is ready to transfer, which jobs are still settling, and whether any payout blockers need attention.",
    summaryCards: [
      { label: "Payout Ready", value: "$860", tone: "success" },
      { label: "Processing", value: "$240", tone: "warning" },
      { label: "Fees", value: "$126", tone: "default" },
    ],
    payoutStatus: {
      state: "ready",
      label: "Payout ready",
      note: "Your next weekly transfer is ready once the settlement window opens.",
    },
    payoutRequest: {
      label: "Request payout",
      note: "You can trigger an early payout if the minimum threshold is met.",
      minimumAmount: "$100 minimum",
      feeNote: "$2.50 instant-transfer fee",
    },
    bankAccount: {
      ownerLabel: "Jordan Lee",
      institutionLabel: "TD personal settlement",
      accountMask: "**** 9140",
      status: "connected",
    },
    earningsBreakdown: [
      {
        label: "Ready for transfer",
        amountLabel: "$860",
        note: "Completed work already cleared through the normal payout window.",
      },
      {
        label: "Pending release",
        amountLabel: "$240",
        note: "Recent job value waiting for final release after settlement timing closes.",
      },
      {
        label: "Fees",
        amountLabel: "$126",
        note: "Platform deductions and transfer charges in the visible range.",
      },
    ],
    transactions: [
      {
        id: "txn-4",
        title: "Apartment turnover clean",
        date: "Apr 18",
        amountLabel: "$210",
        status: "processing",
      },
      {
        id: "txn-5",
        title: "Weekly lawn maintenance",
        date: "Apr 17",
        amountLabel: "$120",
        status: "paid",
      },
    ],
  },
  worker: {
    title: "Worker earnings visibility",
    summary:
      "Workers do not control platform payouts, but can still see completed-job value and the operational state of recent work.",
    summaryCards: [
      { label: "Completed Value", value: "$330", tone: "success" },
      { label: "Active Jobs", value: "2", tone: "default" },
    ],
    payoutStatus: {
      state: "processing",
      label: "Company-managed compensation",
      note: "Platform payout settings remain controlled by the provider account.",
    },
    payoutRequest: {
      label: "Provider-managed payout",
      note: "Workers can review payout state here, but direct transfer requests stay owned by the provider account.",
      minimumAmount: "No direct request in worker mode",
      feeNote: "Transfer fees are applied upstream in the provider payout flow",
    },
    bankAccount: {
      ownerLabel: "Worker view only",
      institutionLabel: "Managed by provider account",
      accountMask: "Not editable here",
      status: "pending-review",
    },
    earningsBreakdown: [
      {
        label: "Completed work value",
        amountLabel: "$330",
        note: "Visible value earned by the worker in the current reporting window.",
      },
      {
        label: "Awaiting provider settlement",
        amountLabel: "$210",
        note: "Accepted completion value still inside provider-managed payout timing.",
      },
    ],
    transactions: [
      {
        id: "txn-6",
        title: "Apartment turnover clean",
        date: "Apr 18",
        amountLabel: "$210",
        status: "processing",
      },
    ],
  },
};

const documentsSnapshots: Record<PortalRole, DocumentsSnapshot> = {
  "provider-company": {
    title: "Compliance and document readiness",
    summary:
      "Monitor expiring business documents, pending worker uploads, and the records that could block assignment eligibility.",
    documents: [
      {
        id: "doc-1",
        name: "Business insurance",
        state: "verified",
        note: "Current through July 2026.",
        renewalAction: "No action needed",
      },
      {
        id: "doc-2",
        name: "Marcus truck insurance",
        state: "pending-review",
        note: "Uploaded this morning and waiting for compliance approval.",
        dueLabel: "Review in progress",
        renewalAction: "Monitor reviewer response",
      },
      {
        id: "doc-3",
        name: "Fleet maintenance certification",
        state: "expiring",
        note: "Renew before the Friday dispatch surge.",
        dueLabel: "Due in 5 days",
        renewalAction: "Upload renewal certificate",
      },
    ],
    renewalQueue: [
      {
        id: "renew-company-1",
        title: "Fleet maintenance certification renewal",
        status: "urgent",
        note: "This is the nearest risk to dispatch expansion and should be cleared first.",
      },
    ],
    reuploadGuide: {
      title: "Business document correction path",
      note: "Use this guided flow when business or worker-linked documents are rejected and need a clean resubmission.",
      requiredItems: [
        "Upload a clearer PDF or high-resolution image",
        "Confirm policy number and expiry date are visible",
        "Replace any outdated certificate before resubmitting",
      ],
    },
    suspensionImpact: {
      title: "Assignment risk if documents lapse",
      note: "Expired vehicle, insurance, or operating records can narrow team eligibility and block dispatch capacity.",
    },
  },
  "provider-individual": {
    title: "Your verification center",
    summary:
      "Keep personal and business documentation current so jobs, payouts, and coverage are not interrupted.",
    documents: [
      {
        id: "doc-4",
        name: "Liability insurance",
        state: "pending-review",
        note: "Resubmitted after last week's correction request.",
        dueLabel: "Awaiting review",
        renewalAction: "Wait for compliance review",
      },
      {
        id: "doc-5",
        name: "Government ID",
        state: "verified",
        note: "No action needed.",
        renewalAction: "No action needed",
      },
    ],
    renewalQueue: [
      {
        id: "renew-individual-1",
        title: "Liability insurance follow-up",
        status: "upcoming",
        note: "Keep this visible until the resubmitted insurance clears review.",
      },
    ],
    reuploadGuide: {
      title: "Solo provider re-upload path",
      note: "Use this when compliance requests a corrected or clearer personal file.",
      requiredItems: [
        "Replace the rejected file with a current document",
        "Check that legal name and expiry match account records",
        "Resubmit before the review hold affects payouts",
      ],
    },
  },
  worker: {
    title: "Worker compliance center",
    summary:
      "Track certifications, renewals, and approval states that affect assignment readiness.",
    documents: [
      {
        id: "doc-6",
        name: "WHMIS certificate",
        state: "expiring",
        note: "Renew before next Monday to avoid assignment restrictions.",
        dueLabel: "Due in 3 days",
        renewalAction: "Upload renewed certificate",
      },
      {
        id: "doc-7",
        name: "Driver abstract",
        state: "rejected",
        note: "The uploaded copy was unreadable. Upload a higher-resolution scan.",
        dueLabel: "Action required",
        renewalAction: "Re-upload cleaner scan",
      },
    ],
    renewalQueue: [
      {
        id: "renew-worker-1",
        title: "WHMIS certificate expiry",
        status: "urgent",
        note: "Renewal is needed soon to keep assignment eligibility active.",
      },
      {
        id: "renew-worker-2",
        title: "Driver abstract re-upload",
        status: "suspended",
        note: "Rejected upload is already affecting route-based assignment readiness.",
      },
    ],
    reuploadGuide: {
      title: "Worker re-upload checklist",
      note: "This is the web surface that will later map directly to real upload and review endpoints.",
      requiredItems: [
        "Upload a sharper, full-frame document image",
        "Check that expiry and certificate number are readable",
        "Resubmit before the suspension window widens",
      ],
    },
    suspensionImpact: {
      title: "Assignment eligibility can pause automatically",
      note: "Expired or rejected documents can suspend job eligibility until the renewed file is reviewed and cleared.",
    },
  },
};

const issuesSnapshots: Record<PortalRole, IssuesSnapshot> = {
  "provider-company": {
    title: "Reviews, disputes, and risk signals",
    summary:
      "See how recent service quality, cancellations, and disputes are affecting trust and operational risk.",
    reviewSummary: {
      averageRating: "4.8",
      totalReviews: "184 reviews",
      highlight: "Punctual arrival and photo proof continue to drive strong review sentiment.",
    },
    disputes: [
      {
        id: "issue-1",
        title: "Customer disputed same-day hauling add-on fee",
        status: "awaiting-response",
        updatedAt: "Updated 45 min ago",
        note: "Upload route photos and signed scope change note before the 48-hour response window closes.",
      },
      {
        id: "issue-2",
        title: "Late arrival appeal under review",
        status: "under-review",
        updatedAt: "Updated yesterday",
        note: "Dispatch logs and traffic delay screenshots have already been submitted.",
      },
    ],
    riskFlags: [
      {
        id: "risk-company-1",
        title: "Late-arrival pattern needs review",
        severity: "watch",
        note: "Same-day route tightening is starting to affect arrival confidence on commercial jobs.",
      },
      {
        id: "risk-company-2",
        title: "Document-linked dispatch fragility",
        severity: "elevated",
        note: "Pending vehicle and insurance corrections could reduce available workforce quickly.",
      },
    ],
  },
  "provider-individual": {
    title: "Customer feedback and issue handling",
    summary:
      "Track your review health and respond quickly to cancellations or disputes before they affect provider priority.",
    reviewSummary: {
      averageRating: "4.9",
      totalReviews: "62 reviews",
      highlight: "Customers consistently mention professionalism and strong completion notes.",
    },
    disputes: [
      {
        id: "issue-3",
        title: "Cancellation penalty review",
        status: "under-review",
        updatedAt: "Updated today",
        note: "Emergency documentation has been submitted for manual review.",
      },
    ],
    riskFlags: [
      {
        id: "risk-individual-1",
        title: "Insurance review can affect payout timing",
        severity: "watch",
        note: "Solo-provider flow should keep financial and compliance blockers visibly connected.",
      },
    ],
  },
  worker: {
    title: "Service feedback and quality signals",
    summary:
      "Workers do not resolve disputes directly, but can still see the quality and evidence signals that affect future assignments.",
    reviewSummary: {
      averageRating: "4.8",
      totalReviews: "27 reviews",
      highlight: "Photo completeness and route consistency remain your strongest trust signals.",
    },
    disputes: [
      {
        id: "issue-4",
        title: "Completion evidence follow-up",
        status: "resolved",
        updatedAt: "Resolved today",
        note: "After photos were accepted and the customer inquiry was closed.",
      },
    ],
    riskFlags: [
      {
        id: "risk-worker-1",
        title: "Rejected driver abstract affects route eligibility",
        severity: "elevated",
        note: "Route-based and logistics assignments should stay restricted until the document is cleared.",
      },
      {
        id: "risk-worker-2",
        title: "Response-time trend under watch",
        severity: "watch",
        note: "Dispatch confidence is slightly lower on early-morning acknowledgement speed.",
      },
    ],
  },
};

function getEarningsForScenario(
  role: PortalRole,
  controls?: MockControls,
): EarningsSnapshot {
  const snapshot = structuredClone(earningsSnapshots[role]);

  if (controls?.scenario === "blocked" && role === "provider-individual") {
    snapshot.payoutStatus = {
      state: "on-hold",
      label: "Transfer blocked",
      note: "A verification issue is temporarily blocking this payout until documents clear.",
    };
    snapshot.bankAccount.status = "needs-update";
  }

  return snapshot;
}

function getDocumentsForScenario(
  role: PortalRole,
  controls?: MockControls,
): DocumentsSnapshot {
  const snapshot = structuredClone(documentsSnapshots[role]);

  if (controls?.scenario === "risk") {
    snapshot.documents.unshift({
      id: "doc-risk",
      name: "Scenario-generated compliance warning",
      state: "expiring",
      note: "Use this state to validate warning-heavy document layouts.",
      dueLabel: "Due in 24 hours",
      renewalAction: "Escalate renewal",
    });
  }

  return snapshot;
}

function getIssuesForScenario(
  role: PortalRole,
  controls?: MockControls,
): IssuesSnapshot {
  const snapshot = structuredClone(issuesSnapshots[role]);

  if (controls?.scenario === "blocked") {
    snapshot.disputes.unshift({
      id: "issue-blocked",
      title: "Payout hold escalated to compliance review",
      status: "awaiting-response",
      updatedAt: "Updated just now",
      note: "Use this state to validate blocked-flow issue handling and escalation UI.",
    });
    snapshot.riskFlags.unshift({
      id: `risk-${role}-blocked`,
      title: "Blocked scenario escalation",
      severity: "critical",
      note: "Use this state to validate the highest-urgency fraud or trust-review layouts.",
    });
  }

  return snapshot;
}

const complianceService: ComplianceService = {
  async getEarningsSnapshot(role, controls) {
    await applyMockLatency(controls);
    maybeThrowMockError(controls, "compliance");
    return getEarningsForScenario(role, controls);
  },
  async getDocumentsSnapshot(role, controls) {
    await applyMockLatency(controls);
    maybeThrowMockError(controls, "compliance");
    return getDocumentsForScenario(role, controls);
  },
  async getIssuesSnapshot(role, controls) {
    await applyMockLatency(controls);
    maybeThrowMockError(controls, "compliance");
    return getIssuesForScenario(role, controls);
  },
};

export async function getEarningsSnapshot(
  role: PortalRole,
  controls?: MockControls,
) {
  return complianceService.getEarningsSnapshot(role, controls);
}

export async function getDocumentsSnapshot(
  role: PortalRole,
  controls?: MockControls,
) {
  return complianceService.getDocumentsSnapshot(role, controls);
}

export async function getIssuesSnapshot(
  role: PortalRole,
  controls?: MockControls,
) {
  return complianceService.getIssuesSnapshot(role, controls);
}
