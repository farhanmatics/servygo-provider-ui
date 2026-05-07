import { AuthEntryHub } from "@/components/auth/auth-entry-hub";
import { RegisterEntry } from "@/components/auth/register-entry";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  accessStates,
  authRoutes,
  getApprovedDestination,
  getEntryRouteForAccessProfile,
  getOnboardingStartRoute,
  onboardingRoutes,
} from "@/config/auth-foundation";
import {
  getExpectedShellRoutes,
  publicAuthRoutes,
} from "@/config/route-inventory";
import { AsyncSectionState } from "@/components/states/async-section-state";
import { OtpCodeInput } from "@/components/auth/otp-code-input";
import { getNavigationForRole } from "@/config/navigation";
import { authPrivacyFieldRules } from "@/config/privacy-matrix";
import { getCapabilitiesForRole, isPortalRole } from "@/config/roles";
import { getSectionPlaceholderCopy } from "@/config/section-placeholders";
import { getMockControlsFromSearchParams } from "@/lib/mock-controls";
import {
  getJobById,
  getJobsSnapshot,
  getStatusLabel,
} from "@/lib/api/mock/jobs-service";
import { getOverviewSnapshot } from "@/lib/api/mock/overview-service";
import {
  getScheduleSnapshot,
  getTeamSnapshot,
  getWorkerById,
} from "@/lib/api/mock/workforce-service";
import {
  getDocumentsSnapshot,
  getEarningsSnapshot,
  getIssuesSnapshot,
} from "@/lib/api/mock/compliance-service";
import {
  getConversationDetail,
  getMessagesSnapshot,
} from "@/lib/api/mock/communication-service";
import {
  getNotificationsSnapshot,
  getPerformanceSnapshot,
} from "@/lib/api/mock/engagement-service";
import {
  getAccountSetupSnapshot,
  getAccessStatusSnapshot,
  getAuthFoundationSnapshot,
  getDemoHandoffSnapshot,
  getLoginSnapshot,
  getMfaChallengeSnapshot,
  getPasswordRecoverySnapshot,
  getPrivacyAccountSnapshot,
  getProviderOnboardingSnapshot,
  getRoleOnboardingStartSnapshot,
  getSessionRoleSnapshot,
  signInWithGoogle,
  signInWithPassword,
  getVerificationSnapshot,
  verifyOtp,
  getWorkerOnboardingSnapshot,
} from "@/lib/api/mock/auth-service";

describe("portal role configuration", () => {
  it("recognizes the supported provider portal roles", () => {
    expect(isPortalRole("provider-company")).toBe(true);
    expect(isPortalRole("provider-individual")).toBe(true);
    expect(isPortalRole("worker")).toBe(true);
    expect(isPortalRole("admin")).toBe(false);
  });

  it("grants worker management only to company providers", () => {
    expect(getCapabilitiesForRole("provider-company").canManageWorkers).toBe(
      true,
    );
    expect(getCapabilitiesForRole("provider-individual").canManageWorkers).toBe(
      false,
    );
    expect(getCapabilitiesForRole("worker").canManageWorkers).toBe(false);
  });
});

describe("navigation", () => {
  it("includes team navigation for company providers only", () => {
    const companyNav = getNavigationForRole("provider-company").map(
      (item) => item.label,
    );
    const workerNav = getNavigationForRole("worker").map((item) => item.label);

    expect(companyNav).toContain("Team");
    expect(companyNav).toContain("Messages");
    expect(companyNav).toContain("Notifications");
    expect(companyNav).toContain("Performance");
    expect(workerNav).not.toContain("Team");
    expect(workerNav).toContain("Schedule");
  });

  it("matches the route inventory for every supported role", () => {
    expect(
      getNavigationForRole("provider-company").map((item) => item.href),
    ).toEqual(getExpectedShellRoutes("provider-company"));
    expect(
      getNavigationForRole("provider-individual").map((item) => item.href),
    ).toEqual(getExpectedShellRoutes("provider-individual"));
    expect(getNavigationForRole("worker").map((item) => item.href)).toEqual(
      getExpectedShellRoutes("worker"),
    );
  });
});

describe("overview mock service", () => {
  it("returns role-specific dashboard data through an async adapter", async () => {
    const companySnapshot = await getOverviewSnapshot("provider-company");
    const workerSnapshot = await getOverviewSnapshot("worker");

    expect(companySnapshot.kpis.some((kpi) => kpi.label === "Active Workers")).toBe(
      true,
    );
    expect(workerSnapshot.kpis.some((kpi) => kpi.label === "Active Workers")).toBe(
      false,
    );
    expect(companySnapshot.alerts.length).toBeGreaterThan(0);
    expect(companySnapshot.pendingActions.length).toBeGreaterThan(1);
    expect(workerSnapshot.recentActivity.length).toBeGreaterThan(1);
    expect(
      companySnapshot.pendingActions.some(
        (action) => action.title === "Review worker document expiries",
      ),
    ).toBe(true);
    expect(
      workerSnapshot.pendingActions.some(
        (action) => action.title === "Confirm tomorrow's first arrival window",
      ),
    ).toBe(true);
  });
});

describe("async section state", () => {
  it("renders the requested state variant content", () => {
    render(
      <AsyncSectionState
        title="Payouts on hold"
        description="Connect a bank account to release transfers."
        tone="warning"
      />,
    );

    expect(screen.getByText("Payouts on hold")).toBeInTheDocument();
    expect(
      screen.getByText("Connect a bank account to release transfers."),
    ).toBeInTheDocument();
  });
});

describe("section placeholder copy", () => {
  it("returns role-aware copy for non-overview phase 1 routes", () => {
    const workerSchedule = getSectionPlaceholderCopy("worker", "schedule");
    const companyTeam = getSectionPlaceholderCopy("provider-company", "team");

    expect(workerSchedule.title).toContain("Schedule");
    expect(workerSchedule.description).toContain("worker");
    expect(companyTeam.description).toContain("company provider");
  });
});

describe("jobs mock service", () => {
  it("returns grouped jobs and exposes expiring available jobs", async () => {
    const companyJobs = await getJobsSnapshot("provider-company");
    const workerJobs = await getJobsSnapshot("worker");

    expect(companyJobs.available.length).toBeGreaterThan(0);
    expect(companyJobs.bidding.length).toBeGreaterThan(0);
    expect(companyJobs.assigned.length).toBeGreaterThan(0);
    expect(
      companyJobs.available.some((job) => job.availableUntil !== undefined),
    ).toBe(true);
    expect(workerJobs.available.length).toBe(0);
    expect(workerJobs.bidding.length).toBe(0);
    expect(workerJobs.assigned.every((job) => job.assignedWorker !== undefined)).toBe(
      true,
    );
  });

  it("returns a detailed job workspace with checklist and evidence", async () => {
    const companyDetail = await getJobById("provider-company", "job-101");
    const workerDetail = await getJobById("worker", "job-301");

    expect(companyDetail).not.toBeNull();
    expect(workerDetail).not.toBeNull();
    expect(companyDetail?.checklist.length).toBeGreaterThan(1);
    expect(workerDetail?.evidenceItems.length).toBeGreaterThan(0);
    expect(workerDetail?.executionActions.length).toBeGreaterThan(1);
    expect(companyDetail?.candidateWorkers.length).toBeGreaterThan(0);
    expect(companyDetail?.routeSuggestions.length).toBeGreaterThan(0);
    expect(workerDetail?.trackingConsent.state).toBeDefined();
    expect(workerDetail?.safetyActions.length).toBeGreaterThan(0);
  });

  it("formats status labels for use in the jobs UI", () => {
    expect(getStatusLabel("available")).toBe("Available");
    expect(getStatusLabel("in-progress")).toBe("In Progress");
  });
});

describe("workforce mock service", () => {
  it("returns role-aware schedule data for company, individual, and worker views", async () => {
    const companySchedule = await getScheduleSnapshot("provider-company");
    const workerSchedule = await getScheduleSnapshot("worker");

    expect(companySchedule.mode).toBe("team");
    expect(companySchedule.availability.length).toBeGreaterThan(0);
    expect(companySchedule.editableAvailability.length).toBeGreaterThan(0);
    expect(companySchedule.blackoutDates.length).toBeGreaterThan(0);
    expect(companySchedule.policyNotes.length).toBeGreaterThan(1);
    expect(workerSchedule.mode).toBe("personal");
    expect(workerSchedule.teamCoverage.length).toBe(0);
    expect(workerSchedule.overrideNote).toBeDefined();
  });

  it("returns a worker roster and detail for company providers", async () => {
    const teamSnapshot = await getTeamSnapshot("provider-company");
    const individualTeam = await getTeamSnapshot("provider-individual");
    const workerDetail = await getWorkerById("provider-company", "worker-1");

    expect(teamSnapshot.members.length).toBeGreaterThan(1);
    expect(
      teamSnapshot.members.some((member) => member.status === "pending-docs"),
    ).toBe(true);
    expect(individualTeam.members.length).toBe(0);
    expect(workerDetail).not.toBeNull();
    expect(workerDetail?.certifications.length).toBeGreaterThan(0);
    expect(workerDetail?.recentAssignments.length).toBeGreaterThan(0);
  });
});

describe("money and compliance mock service", () => {
  it("returns earnings with payout state and transactions", async () => {
    const companyEarnings = await getEarningsSnapshot("provider-company");
    const individualEarnings = await getEarningsSnapshot("provider-individual");

    expect(companyEarnings.summaryCards.length).toBeGreaterThan(1);
    expect(companyEarnings.payoutStatus.state).toBe("on-hold");
    expect(companyEarnings.bankAccount.status).toBe("needs-update");
    expect(companyEarnings.earningsBreakdown.length).toBeGreaterThan(1);
    expect(individualEarnings.transactions.length).toBeGreaterThan(0);
    expect(individualEarnings.payoutRequest.minimumAmount).toContain("$100");
  });

  it("returns document lifecycle states and review issues", async () => {
    const workerDocuments = await getDocumentsSnapshot("worker");
    const companyIssues = await getIssuesSnapshot("provider-company");

    expect(
      workerDocuments.documents.some((document) => document.state === "expiring"),
    ).toBe(true);
    expect(workerDocuments.renewalQueue.length).toBeGreaterThan(1);
    expect(workerDocuments.reuploadGuide?.requiredItems.length).toBeGreaterThan(1);
    expect(workerDocuments.suspensionImpact?.title).toBeDefined();
    expect(
      companyIssues.disputes.some((issue) => issue.status === "awaiting-response"),
    ).toBe(true);
    expect(companyIssues.reviewSummary.averageRating).toBeDefined();
    expect(companyIssues.riskFlags.length).toBeGreaterThan(0);
  });
});

describe("mock controls", () => {
  it("parses scenario, latency, and error toggles from search params", () => {
    const controls = getMockControlsFromSearchParams({
      scenario: "blocked",
      latency: "1200",
      error: "jobs",
    });

    expect(controls.scenario).toBe("blocked");
    expect(controls.latencyMs).toBe(1200);
    expect(controls.errorTarget).toBe("jobs");
  });

  it("applies a blocked scenario to individual earnings and can raise service errors", async () => {
    const blockedEarnings = await getEarningsSnapshot("provider-individual", {
      scenario: "blocked",
    });

    expect(blockedEarnings.payoutStatus.state).toBe("on-hold");

    await expect(
      getOverviewSnapshot("worker", { errorTarget: "overview" }),
    ).rejects.toThrow("overview mock service forced error");
  });
});

describe("engagement mock service", () => {
  it("returns role-aware notifications and performance snapshots", async () => {
    const workerNotifications = await getNotificationsSnapshot("worker");
    const companyPerformance = await getPerformanceSnapshot("provider-company");

    expect(workerNotifications.items.length).toBeGreaterThan(1);
    expect(
      workerNotifications.items.some((item) => item.channel === "push"),
    ).toBe(true);
    expect(workerNotifications.safetyHistory.length).toBeGreaterThan(0);
    expect(companyPerformance.metrics.length).toBeGreaterThan(3);
    expect(companyPerformance.customerQuotes.length).toBeGreaterThan(1);
    expect(companyPerformance.trustSignals.length).toBeGreaterThan(0);
  });

  it("applies engagement scenarios and forced error states", async () => {
    const blockedNotifications = await getNotificationsSnapshot("worker", {
      scenario: "blocked",
    });
    const riskPerformance = await getPerformanceSnapshot("worker", {
      scenario: "risk",
    });

    expect(
      blockedNotifications.items.some((item) => item.id === "notif-worker-blocked"),
    ).toBe(true);
    expect(
      blockedNotifications.safetyHistory.some((item) => item.id === "safety-worker-blocked"),
    ).toBe(true);
    expect(
      riskPerformance.trustSignals.some((signal) => signal.id === "trust-worker-risk"),
    ).toBe(true);

    await expect(
      getPerformanceSnapshot("worker", { errorTarget: "engagement" }),
    ).rejects.toThrow("engagement mock service forced error");
  });
});

describe("communication mock service", () => {
  it("returns role-aware conversations and active thread detail", async () => {
    const workerMessages = await getMessagesSnapshot("worker");
    const activeConversation = await getConversationDetail(
      "worker",
      workerMessages.activeConversationId,
    );

    expect(workerMessages.conversations.length).toBeGreaterThan(0);
    expect(workerMessages.unreadCount).toContain("unread");
    expect(activeConversation).not.toBeNull();
    expect(activeConversation?.messages.length).toBeGreaterThan(1);
  });

  it("supports communication error controls", async () => {
    await expect(
      getMessagesSnapshot("worker", { errorTarget: "communication" }),
    ).rejects.toThrow("communication mock service forced error");
  });
});

describe("auth foundation", () => {
  it("defines shared auth and onboarding route families", () => {
    expect(authRoutes.authHome).toBe("/");
    expect(authRoutes.demoHome).toBe("/demo");
    expect(publicAuthRoutes).toContain("/auth");
    expect(publicAuthRoutes).toContain("/auth/sign-in");
    expect(authRoutes.otp).toBe("/auth/otp");
    expect(authRoutes.mfa).toBe("/auth/mfa");
    expect(authRoutes.sessionRole).toBe("/auth/session-role");
    expect(onboardingRoutes.providerCompany).toBe("/onboarding/provider-company");
    expect(onboardingRoutes.worker).toBe("/onboarding/worker");
    expect(accessStates).toContain("pending-review");
    expect(accessStates).toContain("approved");
    expect(accessStates).toContain("mfa-required");
  });

  it("routes access states to the correct next destination", () => {
    expect(
      getEntryRouteForAccessProfile({ accessState: "anonymous" }),
    ).toBe("/");
    expect(
      getEntryRouteForAccessProfile({ accessState: "mfa-required" }),
    ).toBe("/auth/otp");
    expect(
      getEntryRouteForAccessProfile({ accessState: "otp-verified" }),
    ).toBe("/provider-company/overview");
    expect(
      getEntryRouteForAccessProfile({
        accessState: "registration-in-progress",
        role: "provider-company",
      }),
    ).toBe("/onboarding/provider-company");
    expect(
      getEntryRouteForAccessProfile({
        accessState: "approved",
        role: "worker",
      }),
    ).toBe("/worker/overview");
    expect(
      getEntryRouteForAccessProfile({
        accessState: "pending-review",
        role: "provider-individual",
      }),
    ).toBe("/onboarding/status");
    expect(getOnboardingStartRoute("provider-individual")).toBe(
      "/onboarding/provider-individual",
    );
    expect(getApprovedDestination("provider-company")).toBe(
      "/provider-company/overview",
    );
  });

  it("exposes privacy field rules for PIPEDA-first auth planning", () => {
    expect(
      authPrivacyFieldRules.some((rule) => rule.key === "email" && rule.required),
    ).toBe(true);
    expect(
      authPrivacyFieldRules.some(
        (rule) =>
          rule.key === "consent-records" &&
          rule.classification === "consent" &&
          rule.userCanCorrect === false,
      ),
    ).toBe(true);
    expect(
      authPrivacyFieldRules.every(
        (rule) => rule.purpose.length > 0 && rule.retentionNote.length > 0,
      ),
    ).toBe(true);
  });

  it("returns an auth foundation snapshot through a mock adapter seam", async () => {
    const snapshot = await getAuthFoundationSnapshot();

    expect(snapshot.entryCards.length).toBe(3);
    expect(snapshot.entryCards.some((card) => card.href === "/demo")).toBe(true);
    expect(snapshot.privacyHighlights.length).toBeGreaterThan(2);
    expect(snapshot.supportedAccessStates).toContain("suspended");
  });

  it("renders auth entry paths that separate demo access from shared sign-in", async () => {
    const snapshot = await getAuthFoundationSnapshot();

    render(<AuthEntryHub snapshot={snapshot} />);

    expect(screen.getByText("Sign in")).toBeInTheDocument();
    expect(screen.getByText("Create account")).toBeInTheDocument();
    expect(screen.getByText("Continue as demo")).toBeInTheDocument();
  });

  it("returns shared account setup fields and consent checkpoints", async () => {
    const snapshot = await getAccountSetupSnapshot();

    expect(snapshot.fields.length).toBeGreaterThan(3);
    expect(snapshot.fields.some((field) => field.key === "phone")).toBe(true);
    expect(snapshot.consentChecklist.length).toBeGreaterThan(1);
  });

  it("returns a login snapshot plus password and Google auth outcomes", async () => {
    const snapshot = await getLoginSnapshot();
    const passwordResult = await signInWithPassword({
      email: "name@servygo.ca",
      password: "mock-password",
    });
    const googleResult = await signInWithGoogle({
      emailHint: "name@servygo.ca",
    });

    expect(snapshot.fields.some((field) => field.key === "email")).toBe(true);
    expect(snapshot.methods.some((method) => method.method === "google")).toBe(
      true,
    );
    expect(passwordResult.status).toBe("mfa-required");
    expect(passwordResult.nextRoute).toBe("/auth/otp");
    expect(googleResult.status).toBe("mfa-required");
  });

  it("returns MFA challenge snapshots and OTP verification outcomes", async () => {
    const snapshot = await getMfaChallengeSnapshot();
    const success = await verifyOtp({
      challengeId: snapshot.challengeId,
      code: "123456",
    });
    const invalid = await verifyOtp({
      challengeId: snapshot.challengeId,
      code: "654321",
    });
    const expired = await verifyOtp({
      challengeId: snapshot.challengeId,
      code: "000000",
    });

    expect(snapshot.deliveryMethod).toBe("email-otp");
    expect(snapshot.codeLength).toBe(6);
    expect(success.status).toBe("verified");
    expect(success.nextRoute).toBe("/provider-company/overview");
    expect(invalid.status).toBe("invalid-code");
    expect(expired.status).toBe("expired-code");
  });

  it("returns a session-role snapshot that is explicitly temporary", async () => {
    const snapshot = await getSessionRoleSnapshot();

    expect(snapshot.options.length).toBe(3);
    expect(
      snapshot.options.some((option) => option.role === "provider-company"),
    ).toBe(true);
    expect(snapshot.removalNote.includes("Delete this route")).toBe(true);
  });

  it("renders registration with a selector-driven onboarding path", () => {
    render(<RegisterEntry />);

    expect(screen.getByText("Registration role selector")).toBeInTheDocument();
    expect(screen.getByText("Selected registration path")).toBeInTheDocument();
    expect(screen.getByText("Continue to onboarding")).toBeInTheDocument();
  });

  it("returns recovery and verification snapshots with edge-state notices", async () => {
    const recovery = await getPasswordRecoverySnapshot();
    const verification = await getVerificationSnapshot();

    expect(recovery.states.length).toBeGreaterThan(1);
    expect(
      recovery.states.some((state) => state.title === "Recovery code sent"),
    ).toBe(true);
    expect(verification.fields.some((field) => field.key === "verification-code")).toBe(
      true,
    );
    expect(
      verification.states.some((state) => state.title === "Verification expired"),
    ).toBe(true);
  });

  it("returns role-specific onboarding start snapshots after registration branching", async () => {
    const company = await getRoleOnboardingStartSnapshot("provider-company");
    const worker = await getRoleOnboardingStartSnapshot("worker");

    expect(company.steps.length).toBeGreaterThan(2);
    expect(
      company.checklist.some((item) => item.includes("Business identity")),
    ).toBe(true);
    expect(
      worker.steps.some((step) => step.title === "Confirm worker account path"),
    ).toBe(true);
  });

  it("returns distinct provider onboarding workspaces for company and individual flows", async () => {
    const company = await getProviderOnboardingSnapshot("provider-company");
    const individual = await getProviderOnboardingSnapshot("provider-individual");

    expect(company.sections.length).toBeGreaterThan(2);
    expect(
      company.sections.some((section) => section.title === "Company identity"),
    ).toBe(true);
    expect(
      company.submitState.label.includes("company review"),
    ).toBe(true);

    expect(individual.sections.length).toBeGreaterThan(1);
    expect(
      individual.sections.some((section) => section.title === "Provider identity"),
    ).toBe(true);
    expect(
      individual.submitState.label.includes("individual review"),
    ).toBe(true);
  });

  it("returns a worker onboarding workspace with invite and readiness structure", async () => {
    const worker = await getWorkerOnboardingSnapshot();

    expect(worker.sections.length).toBeGreaterThan(2);
    expect(
      worker.sections.some((section) => section.title === "Worker account path"),
    ).toBe(true);
    expect(
      worker.readinessChecklist.some((item) => item.includes("Invite")),
    ).toBe(true);
  });

  it("returns access status cards for gating pending, approved, and suspended users", async () => {
    const snapshot = await getAccessStatusSnapshot();

    expect(snapshot.cards.some((card) => card.state === "pending-review")).toBe(
      true,
    );
    expect(snapshot.cards.some((card) => card.state === "approved")).toBe(true);
    expect(snapshot.cards.some((card) => card.state === "suspended")).toBe(
      true,
    );
  });

  it("returns privacy and account-rights snapshots per role", async () => {
    const company = await getPrivacyAccountSnapshot("provider-company");
    const worker = await getPrivacyAccountSnapshot("worker");

    expect(company.consentHistory.length).toBeGreaterThan(1);
    expect(
      company.accountRightsActions.some(
        (action) => action.title === "Request account data export",
      ),
    ).toBe(true);
    expect(
      worker.notificationPreferences.some(
        (item) => item.channel === "Assignment and schedule alerts",
      ),
    ).toBe(true);
    expect(worker.retentionNotes.length).toBeGreaterThan(1);
  });

  it("returns a demo handoff snapshot with seeded personas and replacement notes", async () => {
    const snapshot = await getDemoHandoffSnapshot();

    expect(snapshot.personas.length).toBe(3);
    expect(snapshot.personas.some((persona) => persona.href === "/worker/overview")).toBe(
      true,
    );
    expect(
      snapshot.handoffSteps.some((step) =>
        step.title.includes("Swap the auth adapter"),
      ),
    ).toBe(true);
    expect(
      snapshot.boundaryNotes.some((note) => note.includes("/")),
    ).toBe(true);
  });

  it("advances OTP focus, supports backspace, and distributes pasted codes", () => {
    render(<OtpCodeInput codeLength={6} />);

    const digitOne = screen.getByLabelText("OTP digit 1") as HTMLInputElement;
    const digitTwo = screen.getByLabelText("OTP digit 2") as HTMLInputElement;
    const digitThree = screen.getByLabelText("OTP digit 3") as HTMLInputElement;
    const digitSix = screen.getByLabelText("OTP digit 6") as HTMLInputElement;

    expect(digitOne).toHaveFocus();

    fireEvent.change(digitOne, { target: { value: "1" } });
    expect(digitOne.value).toBe("1");
    expect(digitTwo).toHaveFocus();

    fireEvent.change(digitTwo, { target: { value: "2" } });
    expect(digitThree).toHaveFocus();

    fireEvent.keyDown(digitThree, { key: "Backspace" });
    expect(digitTwo).toHaveFocus();

    fireEvent.paste(digitOne, {
      clipboardData: {
        getData: () => "987654",
      },
    });

    expect(digitOne.value).toBe("9");
    expect(digitTwo.value).toBe("8");
    expect(digitThree.value).toBe("7");
    expect(digitSix.value).toBe("4");
    expect(digitSix).toHaveFocus();
  });
});
