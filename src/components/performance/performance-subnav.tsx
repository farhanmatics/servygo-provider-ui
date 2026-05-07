"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { useAuth } from "@/lib/auth/auth-provider";
import { canViewTeamPerformance } from "@/lib/mock/performance";

const LINKS: {
  href: string;
  label: string;
  match: (p: string) => boolean;
  requiresCompany?: true;
}[] = [
  {
    href: "/performance",
    label: "Overview",
    match: (p) => p === "/performance",
  },
  {
    href: "/performance/reviews",
    label: "Reviews",
    match: (p) => p.startsWith("/performance/reviews"),
  },
  {
    href: "/performance/metrics",
    label: "Metrics",
    match: (p) => p.startsWith("/performance/metrics"),
  },
  {
    href: "/performance/flags",
    label: "Trust flags",
    match: (p) => p.startsWith("/performance/flags"),
  },
  {
    href: "/performance/team",
    label: "Team board",
    match: (p) => p.startsWith("/performance/team"),
    requiresCompany: true,
  },
];

export function PerformanceSubnav() {
  const pathname = usePathname() ?? "";
  const { persona } = useAuth();
  const showTeam = persona && canViewTeamPerformance(persona);

  return (
    <nav
      aria-label="Performance sections"
      className="flex flex-wrap gap-2 border-b border-sand/70 pb-3"
    >
      {LINKS.filter((l) => !l.requiresCompany || showTeam).map((l) => {
        const active = l.match(pathname);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-[13px] font-semibold transition-colors",
              active
                ? "bg-forest text-cream"
                : "bg-warm/60 text-forest hover:bg-warm"
            )}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
