import Link from "next/link";

import type { SessionRoleSnapshot } from "@/types/auth";

type SessionRoleSelectorProps = {
  snapshot: SessionRoleSnapshot;
};

export function SessionRoleSelector({ snapshot }: SessionRoleSelectorProps) {
  return (
    <div className="space-y-4">
      <section className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
          Temporary mock bridge
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-4xl leading-none text-[var(--forest)]">
          {snapshot.heading}
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--stone)]">
          {snapshot.summary}
        </p>
        <p className="mt-4 text-sm leading-7 text-[var(--stone)]">
          {snapshot.reason}
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {snapshot.options.map((option) => (
          <Link
            key={option.role}
            href={option.href}
            className="rounded-[28px] border border-[var(--sand)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)] transition hover:-translate-y-1 hover:border-[var(--spring)]"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
              {option.role}
            </p>
            <h3 className="mt-3 font-[family-name:var(--font-heading)] text-4xl leading-none text-[var(--forest)]">
              {option.title}
            </h3>
            <p className="mt-4 text-sm leading-7 text-[var(--stone)]">
              {option.description}
            </p>
            <p className="mt-4 text-xs leading-6 text-[var(--mid)]">
              Seed state: {option.seedState}
            </p>
          </Link>
        ))}
      </section>

      <section className="rounded-[28px] border border-[rgba(201,164,84,0.28)] bg-[rgba(201,164,84,0.12)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.04)]">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
          Removal note
        </p>
        <p className="mt-3 text-sm leading-7 text-[var(--stone)]">
          {snapshot.removalNote}
        </p>
      </section>
    </div>
  );
}
