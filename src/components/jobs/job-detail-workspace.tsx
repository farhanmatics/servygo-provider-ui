import { ScenarioLink } from "@/components/navigation/scenario-link";
import { BidStatusList } from "@/components/jobs/bid-status-list";
import { BidSubmissionCard } from "@/components/jobs/bid-submission-card";
import { JobCustomerPanel } from "@/components/jobs/job-customer-panel";
import { JobEvidencePanel } from "@/components/jobs/job-evidence-panel";
import { JobRoutePanel } from "@/components/jobs/job-route-panel";
import { JobSafetyPanel } from "@/components/jobs/job-safety-panel";
import { JobStatusActions } from "@/components/jobs/job-status-actions";
import { JobTimerCard } from "@/components/jobs/job-timer-card";
import { TrackingConsentCard } from "@/components/jobs/tracking-consent-card";
import { getCapabilitiesForRole } from "@/config/roles";
import { getStatusLabel } from "@/lib/api/mock/jobs-service";
import type { JobDetail, PortalRole } from "@/types/portal";

type JobDetailWorkspaceProps = {
  role: PortalRole;
  job: JobDetail;
};

export function JobDetailWorkspace({ role, job }: JobDetailWorkspaceProps) {
  const capabilities = getCapabilitiesForRole(role);

  return (
    <div className="space-y-8">
      <section className="rounded-[28px] bg-[linear-gradient(135deg,var(--forest),var(--olive))] px-6 py-6 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
              {job.serviceType}
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-heading)] text-5xl leading-none">
              {job.title}
            </h2>
          </div>
          <span className="rounded-full bg-[rgba(253,250,242,0.14)] px-4 py-2 text-sm font-semibold">
            {getStatusLabel(job.status)}
          </span>
        </div>
        <div className="mt-5 grid gap-3 text-sm leading-7 text-[rgba(253,250,242,0.82)] md:grid-cols-2">
          <p>Customer: {job.customerName}</p>
          <p>Rating: {job.customerRating}</p>
          <p>Schedule: {job.scheduledFor}</p>
          <p>Route: {job.routeLabel}</p>
          <p>Location: {job.location}</p>
          <p>Value: {job.priceLabel}</p>
          <p>Allocation: {job.allocationMode ?? "direct"}</p>
          {job.offerSummary ? <p>{job.offerSummary}</p> : null}
        </div>
        <p className="mt-5 max-w-3xl text-sm leading-7 text-[rgba(253,250,242,0.82)]">
          {job.description}
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Execution checklist
          </h3>
          <div className="mt-4 space-y-3">
            {job.checklist.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-[20px] bg-white px-4 py-3"
              >
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                    item.completed
                      ? "bg-[var(--mint)] text-[var(--forest)]"
                      : "bg-[var(--pale)] text-[var(--forest)]"
                  }`}
                >
                  {item.completed ? "OK" : "DO"}
                </span>
                <span className="text-sm leading-6 text-[var(--body)]">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Status timeline
          </h3>
          <div className="mt-4 space-y-4">
            {job.timeline.map((entry) => (
              <div key={entry.label} className="border-l-2 border-[var(--spring)] pl-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm font-semibold text-[var(--forest)]">
                    {entry.label}
                  </p>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--stone)]">
                    {entry.status}
                  </span>
                </div>
                {entry.timestamp ? (
                  <p className="mt-1 text-sm leading-6 text-[var(--stone)]">
                    {entry.timestamp}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <JobTimerCard timerLabel={job.timerLabel} />
        <JobStatusActions actions={job.executionActions} />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <JobRoutePanel
          routeLabel={job.routeLabel}
          suggestions={job.routeSuggestions}
        />
        <TrackingConsentCard consent={job.trackingConsent} />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <JobEvidencePanel
          items={job.evidenceItems}
          settlementNote={job.settlementNote}
        />

        <div className="space-y-4">
          <JobCustomerPanel
            role={role}
            notes={job.notes}
            actions={job.customerActions}
          />
          {capabilities.canManageWorkers ? (
            <div className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
                Candidate workers
              </p>
              <div className="mt-5 space-y-3">
              {job.candidateWorkers.length > 0 ? (
                job.candidateWorkers.map((worker) => (
                  <div
                    key={worker.id}
                    className="rounded-[20px] border border-[var(--linen)] bg-white px-4 py-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-sm font-semibold text-[var(--forest)]">
                        {worker.name}
                      </p>
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--stone)]">
                        {worker.rating} rating
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                      {worker.availability} | {worker.distanceLabel}
                    </p>
                  </div>
                ))
              ) : (
                <div className="rounded-[20px] border border-dashed border-[var(--sand)] bg-white px-4 py-4 text-sm leading-6 text-[var(--stone)]">
                  This job does not currently require reassignment.
                </div>
              )}
              </div>
            </div>
          ) : (
            <div className="rounded-[20px] border border-[var(--linen)] bg-white px-4 py-4 text-sm leading-6 text-[var(--stone)]">
              Use this workspace to progress status, complete the checklist, and finish evidence upload without leaving the job.
            </div>
          )}
          <JobSafetyPanel actions={job.safetyActions} />
        </div>
      </section>

      {job.bidActivity.length > 0 ? (
        <section className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
          <BidSubmissionCard role={role} bids={job.bidActivity} />
          <BidStatusList bids={job.bidActivity} />
        </section>
      ) : null}

      <ScenarioLink
        href={`/${role}/jobs`}
        className="inline-flex items-center justify-center rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--gilt)]"
      >
        Back to jobs board
      </ScenarioLink>
    </div>
  );
}
