"use client";

import Link from "next/link";
import { useState } from "react";

import { getOnboardingStartRoute } from "@/config/auth-foundation";
import type { PortalRole } from "@/types/portal";

const roleCards: Array<{
  role: PortalRole;
  title: string;
  description: string;
}> = [
  {
    role: "provider-company",
    title: "Provider Company",
    description:
      "Set up a company account, operating footprint, and review-ready business onboarding path.",
  },
  {
    role: "provider-individual",
    title: "Provider Individual",
    description:
      "Create a solo-provider account with a lighter onboarding path and the same privacy foundation.",
  },
  {
    role: "worker",
    title: "Worker",
    description:
      "Start a worker account for invite acceptance, readiness setup, and later approval routing.",
  },
];

export function RegisterEntry() {
  const [selectedRole, setSelectedRole] =
    useState<PortalRole>("provider-company");
  const activeCard =
    roleCards.find((card) => card.role === selectedRole) ?? roleCards[0];

  return (
    <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
      <section className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
          Registration role selector
        </p>
        <label className="mt-4 block">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--stone)]">
            Choose role path
          </span>
          <select
            value={selectedRole}
            onChange={(event) => setSelectedRole(event.target.value as PortalRole)}
            className="mt-2 w-full rounded-[20px] border border-[var(--linen)] bg-white px-4 py-4 text-sm font-semibold text-[var(--forest)] outline-none transition focus:border-[var(--leaf)]"
          >
            {roleCards.map((card) => (
              <option key={card.role} value={card.role}>
                {card.title}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-4 text-sm leading-7 text-[var(--stone)]">
          In the real app, this selector represents how the account will use the
          platform. In demo mode, it also helps inspect the onboarding branches
          without changing the shared account setup.
        </p>
      </section>

      <Link
        href={getOnboardingStartRoute(activeCard.role)}
        className="rounded-[28px] border border-[var(--sand)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)] transition hover:-translate-y-1 hover:border-[var(--spring)]"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--stone)]">
          Selected registration path
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-4xl leading-none text-[var(--forest)]">
          {activeCard.title}
        </h2>
        <p className="mt-4 text-sm leading-7 text-[var(--stone)]">
          {activeCard.description}
        </p>
        <p className="mt-5 text-sm font-semibold text-[var(--forest)]">
          Continue to onboarding
        </p>
      </Link>
    </div>
  );
}
