import { authPrivacyFieldRules } from "@/config/privacy-matrix";
import type { AccountSetupSnapshot } from "@/types/auth";

type AccountSetupPanelProps = {
  snapshot: AccountSetupSnapshot;
};

export function AccountSetupPanel({ snapshot }: AccountSetupPanelProps) {
  return (
    <section className="rounded-[32px] border border-[var(--linen)] bg-white px-6 py-6 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
        {snapshot.heading}
      </p>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--stone)]">
        {snapshot.summary}
      </p>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {snapshot.fields.map((field) => {
          const privacyRule = authPrivacyFieldRules.find(
            (rule) => rule.key === field.privacyKey,
          );

          return (
            <article
              key={field.key}
              className="rounded-[24px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--stone)]">
                {field.label}
              </p>
              <div className="mt-3 rounded-[18px] border border-[var(--linen)] bg-white px-4 py-4 text-sm text-[var(--stone)]">
                {field.placeholder}
              </div>
              <p className="mt-3 text-sm leading-6 text-[var(--stone)]">
                {field.helper}
              </p>
              {privacyRule ? (
                <p className="mt-3 text-xs leading-6 text-[var(--mid)]">
                  PIPEDA note: {privacyRule.pipedaRationale}
                </p>
              ) : null}
            </article>
          );
        })}
      </div>

      <div className="mt-8 rounded-[24px] border border-[var(--linen)] bg-[var(--mint)] px-5 py-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
          Consent checkpoints
        </p>
        <div className="mt-4 space-y-3">
          {snapshot.consentChecklist.map((item) => (
            <p key={item} className="text-sm leading-6 text-[var(--forest)]">
              {item}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
