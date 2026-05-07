"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";

const LINKS: Array<{
  href: string;
  label: string;
  /** If set, require this capability; if "worker-only" show only for worker. */
  gate?: "payout" | "company" | "worker";
}> = [
  { href: "/earnings", label: "Overview" },
  { href: "/earnings/transactions", label: "Transactions" },
  { href: "/earnings/payout", label: "Request payout", gate: "payout" },
  { href: "/earnings/payouts", label: "Payout history", gate: "payout" },
  { href: "/earnings/bank", label: "Bank account", gate: "payout" },
  { href: "/earnings/company", label: "Company", gate: "company" },
  { href: "/earnings/read-only", label: "Team earnings", gate: "worker" },
];

export function EarningsSubnav() {
  const pathname = usePathname() ?? "";
  const { persona } = useAuth();

  if (!persona) return null;

  const items = LINKS.filter((l) => {
    if (l.gate === "payout") return can(persona, "earnings.requestPayout");
    if (l.gate === "company") return can(persona, "earnings.viewCompany");
    if (l.gate === "worker") return persona === "worker";
    return true;
  });

  return (
    <nav
      aria-label="Earnings sections"
      className="flex flex-wrap gap-2 border-b border-sand/60 pb-3"
    >
      {items.map((l) => {
        const active =
          l.href === "/earnings"
            ? pathname === "/earnings"
            : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-pill px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
              active
                ? "bg-forest text-cream"
                : "border border-transparent text-stone hover:border-sand hover:bg-warm/60 hover:text-forest"
            )}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
