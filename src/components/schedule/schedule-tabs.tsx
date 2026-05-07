"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  CalendarDays,
  CalendarOff,
  History,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { ProviderPersona } from "@/lib/auth/types";
import { can } from "@/lib/auth/capabilities";

type Tab = {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  /** When true, only personas with `availability.manageTeam` see it. */
  orgOnly?: boolean;
  /** Prefix match used for active highlighting. */
  matchExact?: boolean;
};

const TABS: Tab[] = [
  {
    id: "weekly",
    label: "Weekly",
    href: "/schedule",
    icon: CalendarClock,
    matchExact: true,
  },
  {
    id: "calendar",
    label: "Calendar",
    href: "/schedule/calendar",
    icon: CalendarDays,
  },
  {
    id: "blackouts",
    label: "Blackouts",
    href: "/schedule/blackouts",
    icon: CalendarOff,
  },
  {
    id: "workers",
    label: "Team",
    href: "/schedule/workers",
    icon: UsersRound,
    orgOnly: true,
  },
  {
    id: "history",
    label: "History",
    href: "/schedule/history",
    icon: History,
  },
];

/**
 * Sticky top-of-section tabs. Rendered inside `(app)/schedule/layout.tsx`
 * so every schedule sub-page gets the same navigation chrome.
 */
export function ScheduleTabs({ persona }: { persona: ProviderPersona }) {
  const pathname = usePathname() ?? "/schedule";
  const visible = TABS.filter(
    (t) => !t.orgOnly || can(persona, "availability.manageTeam")
  );

  return (
    <nav
      aria-label="Schedule sections"
      className="-mx-1 flex flex-wrap items-center gap-1 overflow-x-auto border-b border-sand/70 pb-0.5"
    >
      {visible.map((tab) => {
        const active = tab.matchExact
          ? pathname === tab.href
          : pathname.startsWith(tab.href);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            className={cn(
              "group relative inline-flex items-center gap-2 rounded-t-lg px-3 py-2 text-[13px] font-semibold transition-colors",
              active
                ? "text-forest"
                : "text-stone hover:text-forest"
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{tab.label}</span>
            <span
              aria-hidden
              className={cn(
                "absolute inset-x-2 -bottom-px h-[2px] origin-center scale-x-0 bg-gold transition-transform duration-200",
                active && "scale-x-100"
              )}
            />
          </Link>
        );
      })}
    </nav>
  );
}
