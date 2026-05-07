import { ScenarioLink } from "@/components/navigation/scenario-link";
import type { JobCustomerAction, PortalRole } from "@/types/portal";

type JobCustomerPanelProps = {
  role: PortalRole;
  notes: string;
  actions: JobCustomerAction[];
};

export function JobCustomerPanel({
  role,
  notes,
  actions,
}: JobCustomerPanelProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Customer and dispatch
      </h3>
      <p className="mt-4 text-sm leading-7 text-[var(--stone)]">{notes}</p>
      <div className="mt-4 space-y-3">
        {actions.map((action) => (
          <div
            key={action.label}
            className="rounded-[20px] border border-[var(--linen)] bg-white px-4 py-4"
          >
            <p className="text-sm font-semibold text-[var(--forest)]">
              {action.label}
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
              {action.detail}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-4">
        <ScenarioLink
          href={`/${role}/messages`}
          className="inline-flex items-center justify-center rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--gilt)]"
        >
          Open job-linked messages
        </ScenarioLink>
      </div>
    </div>
  );
}
