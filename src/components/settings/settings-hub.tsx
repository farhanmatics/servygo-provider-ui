import Link from "next/link";

import { FraudMonitoringNote } from "@/components/settings/fraud-monitoring-note";
import type { MockControls } from "@/lib/mock-controls";
import type { PrivacyAccountSnapshot } from "@/types/auth";
import type { PortalRole } from "@/types/portal";

type SettingsHubProps = {
  role: PortalRole;
  controls: MockControls;
  privacySnapshot: PrivacyAccountSnapshot;
};

const scenarioCards = [
  {
    title: "Default",
    query: "scenario=default&latency=10",
    description: "Baseline mock state for normal local development.",
  },
  {
    title: "Risk",
    query: "scenario=risk&latency=600",
    description:
      "Useful for validating warning-heavy flows and tighter operating conditions.",
  },
  {
    title: "Blocked",
    query: "scenario=blocked&latency=1200",
    description:
      "Use when testing payout holds, document issues, and disrupted operations.",
  },
];

const errorCards = [
  "overview",
  "jobs",
  "communication",
  "workforce",
  "compliance",
  "engagement",
] as const;

const toneClasses = {
  active: "border-[rgba(112,138,61,0.28)] bg-[rgba(235,245,212,0.55)] text-[var(--forest)]",
  superseded:
    "border-[rgba(122,108,72,0.18)] bg-[var(--warm)] text-[var(--stone)]",
  verified:
    "border-[rgba(112,138,61,0.28)] bg-[rgba(235,245,212,0.55)] text-[var(--forest)]",
  review: "border-[rgba(196,155,74,0.28)] bg-[rgba(201,164,84,0.12)] text-[var(--forest)]",
  "needs-update":
    "border-[rgba(184,98,58,0.28)] bg-[rgba(184,98,58,0.1)] text-[var(--forest)]",
  available:
    "border-[rgba(112,138,61,0.28)] bg-[rgba(235,245,212,0.55)] text-[var(--forest)]",
  destructive:
    "border-[rgba(184,98,58,0.28)] bg-[rgba(184,98,58,0.1)] text-[var(--forest)]",
  required:
    "border-[rgba(12,21,9,0.1)] bg-[rgba(12,21,9,0.04)] text-[var(--forest)]",
  enabled:
    "border-[rgba(112,138,61,0.28)] bg-[rgba(235,245,212,0.55)] text-[var(--forest)]",
  optional:
    "border-[rgba(122,108,72,0.18)] bg-[var(--warm)] text-[var(--stone)]",
} as const;

export function SettingsHub({
  role,
  controls,
  privacySnapshot,
}: SettingsHubProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-[28px] bg-[linear-gradient(135deg,var(--forest),var(--olive))] px-6 py-6 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
          Settings and handoff
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-5xl leading-none">
          Scenario control, local QA, and integration notes.
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[rgba(253,250,242,0.82)]">
          Phase 6 turns the settings area into the local control center for mock
          scenarios and the handoff guide for developers replacing adapters with
          real APIs.
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Active local profile
          </h3>
          <div className="mt-4 space-y-2 text-sm leading-7 text-[var(--stone)]">
            <p>Role: {role}</p>
            <p>Scenario: {controls.scenario}</p>
            <p>Latency: {controls.latencyMs}ms</p>
            <p>
              Forced error: {controls.errorTarget ? controls.errorTarget : "none"}
            </p>
          </div>
        </div>

        <div className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Adapter replacement guide
          </h3>
          <div className="mt-4 space-y-3 text-sm leading-7 text-[var(--stone)]">
            <p>1. Replace service implementations in `src/lib/api/mock/`.</p>
            <p>2. Keep the contracts in `src/lib/api/contracts/` stable where possible.</p>
            <p>3. Preserve the snapshot shapes expected by pages and components.</p>
            <p>4. Keep scenario controls local-only or strip them from production integrations.</p>
          </div>
        </div>
      </section>

      <section className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
              Phase 15
            </p>
            <h3 className="mt-3 font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
              {privacySnapshot.heading}
            </h3>
            <p className="mt-4 text-sm leading-7 text-[var(--stone)]">
              {privacySnapshot.summary}
            </p>
          </div>
          <div className="rounded-[22px] border border-[rgba(201,164,84,0.24)] bg-[rgba(201,164,84,0.12)] px-4 py-3 text-sm leading-6 text-[var(--forest)]">
            Rights requests remain mock-first here, but the UI now exposes the
            exact surfaces a real auth service will need to fulfill.
          </div>
        </div>

        <div className="mt-6 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[24px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4">
            <h4 className="font-[family-name:var(--font-heading)] text-2xl leading-none text-[var(--forest)]">
              Consent history
            </h4>
            <div className="mt-4 space-y-3">
              {privacySnapshot.consentHistory.map((item) => (
                <div
                  key={`${item.label}-${item.version}`}
                  className="rounded-[20px] border border-[var(--linen)] bg-white px-4 py-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-[var(--forest)]">
                      {item.label}
                    </p>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${toneClasses[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                    Version {item.version} captured {item.capturedAt} via{" "}
                    {item.source}.
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4">
            <h4 className="font-[family-name:var(--font-heading)] text-2xl leading-none text-[var(--forest)]">
              Profile review and correction
            </h4>
            <div className="mt-4 space-y-3">
              {privacySnapshot.profileReviewFields.map((field) => (
                <div
                  key={field.label}
                  className="rounded-[20px] border border-[var(--linen)] bg-white px-4 py-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-[var(--forest)]">
                      {field.label}
                    </p>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${toneClasses[field.state]}`}
                    >
                      {field.state.replace("-", " ")}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                    {field.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <FraudMonitoringNote />

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Account rights actions
          </h3>
          <div className="mt-4 space-y-3">
            {privacySnapshot.accountRightsActions.map((action) => (
              <div
                key={action.title}
                className="rounded-[22px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[var(--forest)]">
                    {action.title}
                  </p>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${toneClasses[action.status]}`}
                  >
                    {action.status}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                  {action.description}
                </p>
                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
                  {action.actionLabel}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
            <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
              Notification baseline
            </h3>
            <div className="mt-4 space-y-3">
              {privacySnapshot.notificationPreferences.map((item) => (
                <div
                  key={item.channel}
                  className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-[var(--forest)]">
                      {item.channel}
                    </p>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${toneClasses[item.state]}`}
                    >
                      {item.state}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
            <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
              Retention and audit seams
            </h3>
            <div className="mt-4 space-y-3 text-sm leading-7 text-[var(--stone)]">
              {privacySnapshot.retentionNotes.map((note) => (
                <p key={note}>{note}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
          Scenario presets
        </h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {scenarioCards.map((card) => (
            <Link
              key={card.title}
              href={`/${role}/overview?${card.query}`}
              className="rounded-[22px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4 transition hover:-translate-y-1 hover:border-[var(--spring)]"
            >
              <p className="text-sm font-semibold text-[var(--forest)]">
                {card.title}
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                {card.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
          Forced error routes
        </h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {errorCards.map((target) => (
            <Link
              key={target}
              href={`/${role}/overview?scenario=default&latency=10&error=${target}`}
              className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4 text-sm leading-6 text-[var(--stone)] transition hover:border-[var(--spring)]"
            >
              Trigger `{target}` error state from the overview route.
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
