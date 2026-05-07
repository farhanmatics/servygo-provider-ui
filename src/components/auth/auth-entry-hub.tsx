import Link from "next/link";

import type { AuthFoundationSnapshot } from "@/types/auth";

type AuthEntryHubProps = {
  snapshot: AuthFoundationSnapshot;
};

const toneStyles = {
  default:
    "border-[var(--sand)] bg-white hover:border-[var(--spring)] hover:-translate-y-1",
  highlight:
    "border-[rgba(45,74,21,0.18)] bg-[linear-gradient(180deg,rgba(235,245,212,0.96),rgba(255,255,255,0.98))] hover:border-[var(--leaf)] hover:-translate-y-1",
};

export function AuthEntryHub({ snapshot }: AuthEntryHubProps) {
  return (
    <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
      <section className="grid gap-4 md:grid-cols-3">
        {snapshot.entryCards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className={`rounded-[28px] border px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)] transition ${toneStyles[card.tone]}`}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--stone)]">
              Entry path
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-heading)] text-4xl leading-none text-[var(--forest)]">
              {card.title}
            </h2>
            <p className="mt-4 text-sm leading-7 text-[var(--stone)]">
              {card.description}
            </p>
          </Link>
        ))}
      </section>

      <section className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
          Privacy foundation
        </p>
        <div className="mt-4 space-y-4">
          {snapshot.privacyHighlights.map((rule) => (
            <article
              key={rule.key}
              className="rounded-[22px] border border-[var(--linen)] bg-white px-4 py-4"
            >
              <h3 className="text-base font-semibold text-[var(--forest)]">
                {rule.label}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                {rule.purpose}
              </p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
                {rule.required ? "Required" : "Optional"} • {rule.classification}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
