import Link from "next/link";

import type { DemoPersona } from "@/types/auth";

type DemoRoleGridProps = {
  personas: DemoPersona[];
};

export function DemoRoleGrid({ personas }: DemoRoleGridProps) {
  return (
    <section className="grid gap-4 lg:grid-cols-3">
      {personas.map((entry) => (
        <Link
          key={entry.href}
          href={entry.href}
          className="rounded-[28px] border border-[var(--sand)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)] transition hover:-translate-y-1 hover:border-[var(--spring)]"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--stone)]">
            Demo role
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-heading)] text-4xl leading-none text-[var(--forest)]">
            {entry.title}
          </h2>
          <p className="mt-4 text-sm leading-7 text-[var(--stone)]">
            {entry.text}
          </p>
          <p className="mt-4 text-xs leading-6 text-[var(--mid)]">
            Seed state: {entry.seedState}
          </p>
        </Link>
      ))}
    </section>
  );
}
