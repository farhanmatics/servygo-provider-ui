import { ScenarioLink } from "@/components/navigation/scenario-link";
import type { PortalRole, TeamSnapshot } from "@/types/portal";

type TeamRosterProps = {
  role: PortalRole;
  snapshot: TeamSnapshot;
};

const statusTone = {
  active: "bg-[var(--mint)] text-[var(--forest)]",
  unavailable: "bg-[var(--pale)] text-[var(--forest)]",
  "pending-docs": "bg-[#fff1f4] text-[var(--ink)]",
  suspended: "bg-[#fff1f4] text-[var(--ink)]",
};

export function TeamRoster({ role, snapshot }: TeamRosterProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-[28px] bg-[linear-gradient(135deg,var(--forest),var(--olive))] px-6 py-6 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
          Team workspace
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-5xl leading-none">
          {snapshot.title}
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[rgba(253,250,242,0.82)]">
          {snapshot.summary}
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Roster
          </h3>
          <div className="mt-4 space-y-3">
            {snapshot.members.length > 0 ? (
              snapshot.members.map((member) => (
                <ScenarioLink
                  key={member.id}
                  href={`/${role}/team/${member.id}`}
                  className="block rounded-[20px] border border-[var(--linen)] bg-white px-4 py-4 transition hover:-translate-y-1 hover:border-[var(--spring)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[var(--forest)]">{member.name}</p>
                      <p className="mt-1 text-sm leading-6 text-[var(--stone)]">
                        {member.roleLabel} | Next shift: {member.nextShift}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${statusTone[member.status]}`}
                    >
                      {member.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                    Rating {member.rating} | {member.certificationsLabel}
                  </p>
                </ScenarioLink>
              ))
            ) : (
              <div className="rounded-[20px] border border-dashed border-[var(--sand)] bg-white px-4 py-5 text-sm leading-6 text-[var(--stone)]">
                No roster members are available in this role view.
              </div>
            )}
          </div>
        </div>

        <section className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Invitation flow
          </h3>
          <p className="mt-4 text-sm leading-7 text-[var(--stone)]">
            {snapshot.invitationBanner}
          </p>
          <div className="mt-5 rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4 text-sm leading-6 text-[var(--stone)]">
            Phase 4 keeps the invitation step mocked, but the roster, status, and readiness surfaces are already structured so the real onboarding workflow can drop into the same seam later.
          </div>
        </section>
      </section>
    </div>
  );
}
