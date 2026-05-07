import { ScenarioLink } from "@/components/navigation/scenario-link";
import type { PortalRole, WorkerDetail } from "@/types/portal";

type WorkerDetailCardProps = {
  role: PortalRole;
  worker: WorkerDetail;
};

const assignmentTone = {
  upcoming: "bg-[var(--pale)] text-[var(--forest)]",
  active: "bg-[var(--mint)] text-[var(--forest)]",
  completed: "bg-white text-[var(--forest)]",
};

export function WorkerDetailCard({ role, worker }: WorkerDetailCardProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-[28px] bg-[linear-gradient(135deg,var(--forest),var(--olive))] px-6 py-6 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
          Worker detail
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-5xl leading-none">
          {worker.name}
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[rgba(253,250,242,0.82)]">
          {worker.notes}
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Readiness snapshot
          </h3>
          <div className="mt-4 space-y-3 text-sm leading-6 text-[var(--stone)]">
            <p>Role: {worker.roleLabel}</p>
            <p>Status: {worker.status}</p>
            <p>Rating: {worker.rating}</p>
            <p>Next shift: {worker.nextShift}</p>
            <p>Availability: {worker.availabilitySummary}</p>
          </div>
          <div className="mt-5 rounded-[20px] border border-[var(--linen)] bg-white px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
              Certifications
            </p>
            <div className="mt-3 space-y-2">
              {worker.certifications.map((certification) => (
                <div
                  key={certification}
                  className="rounded-[16px] bg-[var(--warm)] px-3 py-3 text-sm leading-6 text-[var(--stone)]"
                >
                  {certification}
                </div>
              ))}
            </div>
          </div>
        </div>

        <section className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Recent assignments
          </h3>
          <div className="mt-4 space-y-3">
            {worker.recentAssignments.map((assignment) => (
              <div
                key={`${assignment.jobTitle}-${assignment.when}`}
                className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[var(--forest)]">
                    {assignment.jobTitle}
                  </p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${assignmentTone[assignment.status]}`}
                  >
                    {assignment.status}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                  {assignment.when}
                </p>
              </div>
            ))}
          </div>
        </section>
      </section>

      <ScenarioLink
        href={`/${role}/team`}
        className="inline-flex items-center justify-center rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--gilt)]"
      >
        Back to roster
      </ScenarioLink>
    </div>
  );
}
