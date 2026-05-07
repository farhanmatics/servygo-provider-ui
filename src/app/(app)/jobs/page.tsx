"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import {
  JOB_TABS,
  filterJobsByTab,
  jobsForPersona,
  type JobTabId,
} from "@/lib/mock/jobs";
import { JobsTabs } from "@/components/jobs/jobs-tabs";
import { JobListCard } from "@/components/jobs/job-list-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { Job } from "@/lib/mock/types";
import type { ServiceCategory } from "@/lib/auth/types";

const ALL_CATEGORIES: Array<{ id: ServiceCategory | "all"; label: string }> = [
  { id: "all", label: "All services" },
  { id: "cleaning", label: "Cleaning" },
  { id: "lawn", label: "Lawn" },
  { id: "detailing", label: "Detailing" },
  { id: "hauling", label: "Hauling" },
  { id: "handyman", label: "Handyman" },
  { id: "other", label: "Other" },
];

function defaultTabForPersona(persona: string): JobTabId {
  if (persona === "worker") return "upcoming";
  return "available";
}

export default function JobsPage() {
  const { persona, user } = useAuth();
  const params = useSearchParams();

  // tab in URL takes priority; fall back to persona default
  const requested = params.get("tab") as JobTabId | null;
  const validIds = JOB_TABS.map((t) => t.id);
  const active: JobTabId =
    requested && validIds.includes(requested)
      ? requested
      : defaultTabForPersona(persona ?? "individual");

  const [category, setCategory] = React.useState<ServiceCategory | "all">(
    "all"
  );
  const [query, setQuery] = React.useState("");

  if (!persona || !user) return null;

  // Hide tabs the current persona can't see, and fall back if they try
  // to deep-link a hidden one.
  const tabVisible = JOB_TABS.find((t) => t.id === active);
  const hasAccess =
    !tabVisible?.capability || can(persona, tabVisible.capability);
  const effectiveTab = hasAccess ? active : defaultTabForPersona(persona);

  const scoped = jobsForPersona(persona, user.id);
  const byTab = filterJobsByTab(scoped, effectiveTab, user.id);
  const filtered = applyFilters(byTab, { category, query });

  return (
    <div className="flex flex-col gap-5">
      <JobsTabs persona={persona} active={effectiveTab} />

      <FiltersBar
        category={category}
        onCategory={setCategory}
        query={query}
        onQuery={setQuery}
        counts={tabCounts(scoped, user.id)}
        active={effectiveTab}
      />

      {filtered.length === 0 ? (
        <EmptyState tab={effectiveTab} />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((job) => (
            <JobListCard
              key={job.id}
              job={job}
              href={`/jobs/${job.id}`}
              accessory={
                effectiveTab === "bids" ? (
                  <Badge tone="outline">Bid in flight</Badge>
                ) : null
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Sub-components                                                      *
 * ------------------------------------------------------------------ */

function FiltersBar({
  category,
  onCategory,
  query,
  onQuery,
  counts,
  active,
}: {
  category: ServiceCategory | "all";
  onCategory: (c: ServiceCategory | "all") => void;
  query: string;
  onQuery: (s: string) => void;
  counts: Partial<Record<JobTabId, number>>;
  active: JobTabId;
}) {
  return (
    <Card className="flex flex-wrap items-center justify-between gap-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        {ALL_CATEGORIES.map((c) => {
          const isActive = c.id === category;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onCategory(c.id)}
              className={
                "rounded-pill border px-3 py-1 text-[12px] font-semibold transition-colors " +
                (isActive
                  ? "border-gold bg-gold/15 text-forest"
                  : "border-sand bg-cream text-mid hover:border-mid")
              }
            >
              {c.label}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-mid">
          Showing <strong className="text-forest">{counts[active] ?? 0}</strong>{" "}
          job{(counts[active] ?? 0) === 1 ? "" : "s"}
        </span>
        <div className="relative">
          <Input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search by title, address…"
            className="h-10 w-56 pl-9"
          />
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mid" />
        </div>
      </div>
    </Card>
  );
}

function EmptyState({ tab }: { tab: JobTabId }) {
  const [title, body, cta] = emptyCopy(tab);
  return (
    <Card className="grid place-items-center gap-3 p-12 text-center">
      <div
        aria-hidden
        className="grid h-12 w-12 place-items-center rounded-full bg-warm text-mid"
      >
        <IconInbox className="h-5 w-5" />
      </div>
      <h3 className="font-serif text-xl text-forest">{title}</h3>
      <p className="max-w-md text-sm text-mid">{body}</p>
      {cta ? (
        <Button asChild variant="outline" className="mt-2">
          <Link href={cta.href}>{cta.label}</Link>
        </Button>
      ) : null}
    </Card>
  );
}

/* ------------------------------------------------------------------ *
 * helpers                                                             *
 * ------------------------------------------------------------------ */

function applyFilters(
  jobs: Job[],
  opts: { category: ServiceCategory | "all"; query: string }
): Job[] {
  let out = jobs;
  if (opts.category !== "all") {
    out = out.filter((j) => j.category === opts.category);
  }
  const q = opts.query.trim().toLowerCase();
  if (q) {
    out = out.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        j.location.addressLine.toLowerCase().includes(q) ||
        j.location.city.toLowerCase().includes(q) ||
        j.location.label.toLowerCase().includes(q)
    );
  }
  // Stable newest-first ordering by scheduledFor (for queues) or postedAt
  // (for market)
  return [...out].sort(
    (a, b) =>
      new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime()
  );
}

function tabCounts(
  jobs: Job[],
  userId: string
): Partial<Record<JobTabId, number>> {
  const counts: Partial<Record<JobTabId, number>> = {};
  for (const t of JOB_TABS) {
    counts[t.id] = filterJobsByTab(jobs, t.id, userId).length;
  }
  return counts;
}

function emptyCopy(
  tab: JobTabId
): [string, string, { label: string; href: string } | null] {
  switch (tab) {
    case "available":
      return [
        "No open jobs in your radius",
        "We'll surface matching work the moment it hits the market. Widen your travel radius to cast a bigger net.",
        { label: "Review travel radius", href: "/schedule" },
      ];
    case "offered":
      return [
        "No direct offers right now",
        "When a customer or dispatcher sends a job your way, you'll see it here with a 5-minute clock.",
        null,
      ];
    case "upcoming":
      return [
        "Nothing upcoming",
        "Accepted and scheduled jobs will sit here until you start travelling.",
        { label: "Browse available", href: "/jobs?tab=available" },
      ];
    case "in-progress":
      return [
        "No jobs in flight",
        "When you flip En route or clock in, the job lands here with quick links to the cockpit.",
        null,
      ];
    case "completed":
      return [
        "No completed jobs yet",
        "Closed-out work and your receipts will collect here.",
        null,
      ];
    case "cancelled":
      return [
        "Nothing cancelled",
        "Good news — you're running a clean lane.",
        null,
      ];
    case "bids":
      return [
        "No active bids",
        "Place a bid on an open-market job and you'll see it here.",
        { label: "Browse the market", href: "/market" },
      ];
  }
}

/* icons */
function IconSearch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="m11 11 3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
function IconInbox({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <path
        d="M3 12v3.5A1.5 1.5 0 0 0 4.5 17h11a1.5 1.5 0 0 0 1.5-1.5V12m-14 0 2.3-6.5A1.5 1.5 0 0 1 5.2 4.5h9.6a1.5 1.5 0 0 1 1.4 1L17 12m-14 0h4l.8 1.6a1.3 1.3 0 0 0 1.2.7h2a1.3 1.3 0 0 0 1.2-.7L13 12h4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
