import { ScenarioLink } from "@/components/navigation/scenario-link";
import { getStatusLabel } from "@/lib/api/mock/jobs-service";
import type { JobCard, JobsSnapshot, PortalRole } from "@/types/portal";
import { JobOfferActions } from "@/components/jobs/job-offer-actions";

type JobsBoardProps = {
  role: PortalRole;
  snapshot: JobsSnapshot;
};

const sections: Array<{ key: keyof JobsSnapshot; title: string }> = [
  { key: "available", title: "Available" },
  { key: "bidding", title: "Bidding" },
  { key: "assigned", title: "Assigned" },
  { key: "upcoming", title: "Upcoming" },
  { key: "inProgress", title: "In Progress" },
  { key: "completed", title: "Completed" },
];

function JobTile({ role, job }: { role: PortalRole; job: JobCard }) {
  return (
    <ScenarioLink
      href={`/${role}/jobs/${job.id}`}
      className="block rounded-[24px] border border-[var(--linen)] bg-white px-4 py-4 shadow-[0_14px_36px_rgba(12,21,9,0.05)] transition hover:-translate-y-1 hover:border-[var(--spring)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
            {job.serviceType}
          </p>
          <h3 className="mt-2 text-lg font-semibold text-[var(--forest)]">
            {job.title}
          </h3>
        </div>
        <span className="rounded-full bg-[var(--mint)] px-3 py-1 text-xs font-semibold text-[var(--forest)]">
          {getStatusLabel(job.status)}
        </span>
      </div>
      <div className="mt-4 space-y-2 text-sm leading-6 text-[var(--stone)]">
        <p>Customer: {job.customerName}</p>
        <p>Schedule: {job.scheduledFor}</p>
        <p>Location: {job.location}</p>
        <p>Value: {job.priceLabel}</p>
        {job.offerSummary ? <p>{job.offerSummary}</p> : null}
        {job.availableUntil ? <p>{job.availableUntil}</p> : null}
        {job.assignedWorker ? <p>Assigned: {job.assignedWorker}</p> : null}
      </div>
      {job.status === "available" ? <JobOfferActions job={job} /> : null}
    </ScenarioLink>
  );
}

export function JobsBoard({ role, snapshot }: JobsBoardProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-[28px] bg-[linear-gradient(135deg,var(--forest),var(--olive))] px-6 py-6 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
          Jobs workspace
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-5xl leading-none">
          Queue, assignment, and execution in one view.
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[rgba(253,250,242,0.82)]">
          Phases 2 and 3 turn the jobs area into a real operating surface, with direct offers, bidding queues, and linked execution workspaces for each role.
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        {sections.map((section) => {
          const jobs = snapshot[section.key];
          return (
            <div
              key={section.key}
              className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]"
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
                  {section.title}
                </h3>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--stone)]">
                  {jobs.length} jobs
                </span>
              </div>
              <div className="mt-4 space-y-4">
                {jobs.length > 0 ? (
                  jobs.map((job) => <JobTile key={job.id} role={role} job={job} />)
                ) : (
                  <div className="rounded-[22px] border border-dashed border-[var(--sand)] bg-white px-4 py-5 text-sm leading-6 text-[var(--stone)]">
                    No jobs in this state right now.
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
