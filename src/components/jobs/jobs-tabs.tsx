"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Briefcase,
  CircleCheck,
  CircleDashed,
  Compass,
  Gavel,
  Hourglass,
  PlayCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { ProviderPersona } from "@/lib/auth/types";
import { can } from "@/lib/auth/capabilities";
import { JOB_TABS, type JobTabId } from "@/lib/mock/jobs";

const ICONS: Record<JobTabId, LucideIcon> = {
  available: Compass,
  offered: Briefcase,
  upcoming: Hourglass,
  "in-progress": PlayCircle,
  completed: CircleCheck,
  cancelled: CircleDashed,
  bids: Gavel,
};

/**
 * Sticky tab bar for `/jobs` and `/jobs/bids`. Uses the `?tab=` query
 * param so deep links still resolve to the right filter; a bare `/jobs`
 * URL defaults to "Available" (or "Upcoming" for workers).
 */
export function JobsTabs({
  persona,
  active,
}: {
  persona: ProviderPersona;
  active: JobTabId;
}) {
  const pathname = usePathname() ?? "/jobs";
  const params = useSearchParams();

  const visible = JOB_TABS.filter(
    (t) => !t.capability || can(persona, t.capability)
  );

  return (
    <nav
      aria-label="Jobs tabs"
      className="-mx-1 flex flex-wrap items-center gap-1 overflow-x-auto border-b border-sand/70 pb-0.5"
    >
      {visible.map((tab) => {
        const Icon = ICONS[tab.id];
        // "bids" has a dedicated route; the others live as ?tab= under /jobs.
        const href =
          tab.id === "bids"
            ? "/jobs/bids"
            : `/jobs?tab=${tab.id}`;
        const isActive =
          tab.id === "bids"
            ? pathname.startsWith("/jobs/bids")
            : pathname === "/jobs" &&
              (params.get("tab") ?? active) === tab.id;
        return (
          <Link
            key={tab.id}
            href={href}
            className={cn(
              "group relative inline-flex items-center gap-2 rounded-t-lg px-3 py-2 text-[13px] font-semibold transition-colors",
              isActive ? "text-forest" : "text-stone hover:text-forest"
            )}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{tab.label}</span>
            <span
              aria-hidden
              className={cn(
                "absolute inset-x-2 -bottom-px h-[2px] origin-center scale-x-0 bg-gold transition-transform duration-200",
                isActive && "scale-x-100"
              )}
            />
          </Link>
        );
      })}
    </nav>
  );
}
