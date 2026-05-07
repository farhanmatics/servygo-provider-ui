import Link from "next/link";

import type { PortalRole } from "@/types/portal";

const roleOptions: Array<{
  role: PortalRole;
  href: string;
  label: string;
}> = [
  {
    role: "provider-company",
    href: "/onboarding/provider-company",
    label: "Provider Company",
  },
  {
    role: "provider-individual",
    href: "/onboarding/provider-individual",
    label: "Provider Individual",
  },
  {
    role: "worker",
    href: "/onboarding/worker",
    label: "Worker",
  },
];

type OnboardingRoleSelectorProps = {
  activeRole: PortalRole;
};

export function OnboardingRoleSelector({
  activeRole,
}: OnboardingRoleSelectorProps) {
  return (
    <section className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
        Demo onboarding role
      </p>
      <p className="mt-3 text-sm leading-7 text-[var(--stone)]">
        This temporary selector lets us inspect each onboarding branch while the
        backend is still mocked. The route structure stays the same when real
        role resolution is wired in later.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {roleOptions.map((option) => (
          <Link
            key={option.role}
            href={option.href}
            className={`rounded-[18px] px-4 py-3 text-center text-sm font-semibold transition ${
              option.role === activeRole
                ? "bg-[var(--gold)] text-[var(--ink)]"
                : "border border-[var(--linen)] bg-white text-[var(--forest)] hover:border-[var(--leaf)]"
            }`}
          >
            {option.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
