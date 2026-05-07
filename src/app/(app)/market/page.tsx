"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, LayoutList, MapPinned } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import type { ServiceCategory } from "@/lib/auth/types";
import {
  bidsForJob,
  distanceKmFromAnchor,
  marketJobsForPersona,
} from "@/lib/mock/jobs";
import type { Job } from "@/lib/mock/types";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { JobListCard } from "@/components/jobs/job-list-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils/cn";

const STORAGE_FILTERS = "servygo.provider.market.filters";
const STORAGE_ALERTS = "servygo.provider.market.smartAlerts";

const ALL_CATEGORIES: Array<{ id: ServiceCategory | "all"; label: string }> = [
  { id: "all", label: "All services" },
  { id: "cleaning", label: "Cleaning" },
  { id: "lawn", label: "Lawn" },
  { id: "detailing", label: "Detailing" },
  { id: "hauling", label: "Hauling" },
  { id: "handyman", label: "Handyman" },
  { id: "other", label: "Other" },
];

type BudgetBand = "all" | "quote" | "under150" | "150to400" | "over400";
type DistanceBand = "all" | "15" | "25" | "40";
type SortMode = "deadline" | "nearest" | "budget";

type StoredFilters = {
  category: ServiceCategory | "all";
  budget: BudgetBand;
  distance: DistanceBand;
  sort: SortMode;
  query: string;
};

export default function MarketPage() {
  const { persona, user } = useAuth();
  const [hydrated, setHydrated] = React.useState(false);
  const [view, setView] = React.useState<"split" | "list">("split");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [category, setCategory] = React.useState<ServiceCategory | "all">("all");
  const [budget, setBudget] = React.useState<BudgetBand>("all");
  const [distance, setDistance] = React.useState<DistanceBand>("all");
  const [sort, setSort] = React.useState<SortMode>("deadline");
  const [query, setQuery] = React.useState("");
  const [smartAlerts, setSmartAlerts] = React.useState(false);

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const raw = sessionStorage.getItem(STORAGE_FILTERS);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<StoredFilters>;
          if (parsed.category) setCategory(parsed.category);
          if (parsed.budget) setBudget(parsed.budget);
          if (parsed.distance) setDistance(parsed.distance);
          if (parsed.sort) setSort(parsed.sort);
          if (typeof parsed.query === "string") setQuery(parsed.query);
        }
        const alertRaw = sessionStorage.getItem(STORAGE_ALERTS);
        setSmartAlerts(alertRaw === "1");
      } catch {
        /* ignore */
      }
      setHydrated(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const persistFilters = React.useCallback(() => {
    const payload: StoredFilters = {
      category,
      budget,
      distance,
      sort,
      query,
    };
    try {
      sessionStorage.setItem(STORAGE_FILTERS, JSON.stringify(payload));
    } catch {
      /* ignore */
    }
    toast({
      tone: "success",
      title: "Search saved",
      description:
        "We’ll restore these filters the next time you open the market.",
    });
  }, [category, budget, distance, sort, query]);

  const onSmartAlerts = (on: boolean) => {
    setSmartAlerts(on);
    try {
      sessionStorage.setItem(STORAGE_ALERTS, on ? "1" : "0");
    } catch {
      /* ignore */
    }
    toast({
      tone: on ? "success" : "neutral",
      title: on ? "Smart alerts on" : "Smart alerts off",
      description: on
        ? "Demo: you’d get a push when a job matches your saved search."
        : "You won’t receive market match notifications.",
    });
  };

  if (!persona || !user) return null;

  if (!can(persona, "jobs.browseMarket")) {
    return (
      <div className="flex max-w-xl flex-col gap-4">
        <Link
          href="/dashboard"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-forest hover:text-gold"
        >
          ← Back to dashboard
        </Link>
        <Card className="p-8">
          <Eyebrow>Job market</Eyebrow>
          <SerifHeading as="h1" className="mt-2 text-2xl">
            Market access
          </SerifHeading>
          <p className="mt-3 text-sm leading-relaxed text-stone">
            Field crew accounts don&apos;t browse the open market — your
            organization assigns work to you. Head to{" "}
            <Link href="/jobs" className="font-semibold text-forest underline">
              My jobs
            </Link>{" "}
            for your queue.
          </p>
        </Card>
      </div>
    );
  }

  const raw = marketJobsForPersona(persona, user.id);
  const filtered = applyMarketFilters(raw, {
    category,
    budget,
    distance,
    query,
  });
  const sorted = sortMarketJobs(filtered, sort);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-gold"
        >
          ← Back to dashboard
        </Link>
        <Eyebrow className="mt-4">Market</Eyebrow>
        <SerifHeading
          as="h1"
          className="mt-2 text-[clamp(1.75rem,3vw,2.5rem)]"
        >
          Open jobs on the <em className="text-gold italic">market</em>
        </SerifHeading>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-stone">
          Browse customer-posted work in the Saskatoon metro mock region, tune
          filters, and open a job to review details or place a bid before the
          window closes.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={view === "split" ? "primary" : "outline"}
            onClick={() => setView("split")}
            className="gap-1.5"
          >
            <MapPinned className="h-4 w-4" aria-hidden />
            Map + list
          </Button>
          <Button
            type="button"
            size="sm"
            variant={view === "list" ? "primary" : "outline"}
            onClick={() => setView("list")}
            className="gap-1.5"
          >
            <LayoutList className="h-4 w-4" aria-hidden />
            List only
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[13px] text-stone">
          <Switch
            checked={smartAlerts}
            onChange={(e) => onSmartAlerts(e.target.checked)}
            className="!flex-row-reverse gap-2"
            label={
              <span className="flex items-center gap-1.5 normal-case">
                <Bell className="h-3.5 w-3.5 text-mid" aria-hidden />
                Smart alerts (demo)
              </span>
            }
          />
          <Button type="button" size="sm" variant="outline" onClick={persistFilters}>
            Save this search
          </Button>
        </div>
      </div>

      <Card className="space-y-4 p-4">
        <div className="flex flex-wrap gap-2">
          {ALL_CATEGORIES.map((c) => {
            const active = c.id === category;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={cn(
                  "rounded-pill border px-3 py-1 text-[12px] font-semibold transition-colors",
                  active
                    ? "border-gold bg-gold/15 text-forest"
                    : "border-sand bg-cream text-mid hover:border-mid"
                )}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <fieldset className="min-w-0">
            <legend className="mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
              Budget
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["all", "Any"],
                  ["quote", "Quote"],
                  ["under150", "< $150"],
                  ["150to400", "$150–400"],
                  ["over400", "$400+"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setBudget(id)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-[11px] font-semibold",
                    budget === id
                      ? "border-mid bg-mint/50 text-forest"
                      : "border-sand text-mid hover:border-mid"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="min-w-0">
            <legend className="mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
              Distance
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["all", "Any"],
                  ["15", "≤ 15 km"],
                  ["25", "≤ 25 km"],
                  ["40", "≤ 40 km"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDistance(id)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-[11px] font-semibold",
                    distance === id
                      ? "border-mid bg-mint/50 text-forest"
                      : "border-sand text-mid hover:border-mid"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-stone">
              Sort
            </span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              className="h-9 rounded-md border border-sand bg-cream px-2 text-[13px] font-medium text-forest"
            >
              <option value="deadline">Bid ending soonest</option>
              <option value="nearest">Nearest first</option>
              <option value="budget">Budget (high → low)</option>
            </select>
          </div>

          <div className="relative ms-auto min-w-[200px] flex-1">
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, address, customer…"
              className="h-9 pl-9"
            />
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mid">
              ⌕
            </span>
          </div>
        </div>

        <p className="text-[12px] text-mid">
          {hydrated ? (
            <>
              Showing <strong className="text-forest">{sorted.length}</strong>{" "}
              open job{sorted.length === 1 ? "" : "s"}
              {sorted.length !== raw.length ? (
                <>
                  {" "}
                  (of {raw.length} in your market)
                </>
              ) : null}
              .
            </>
          ) : (
            "Loading filters…"
          )}
        </p>
      </Card>

      {sorted.length === 0 ? (
        <Card className="grid place-items-center gap-3 p-12 text-center">
          <p className="font-serif text-xl text-forest">No jobs match</p>
          <p className="max-w-md text-sm text-stone">
            Widen your filters or check{" "}
            <Link href="/jobs?tab=available" className="font-semibold text-forest underline">
              My jobs → Available
            </Link>{" "}
            for the same pool with tab navigation.
          </p>
        </Card>
      ) : view === "list" ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {sorted.map((job) => (
            <MarketJobCard
              key={job.id}
              job={job}
              canBid={can(persona, "jobs.bid")}
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,380px)]">
          <div className="flex max-h-[min(70dvh,720px)] flex-col gap-2 overflow-y-auto pr-1">
            {sorted.map((job) => (
              <div
                key={job.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedId(job.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedId(job.id);
                  }
                }}
                className={cn(
                  "rounded-xl border text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
                  selectedId === job.id
                    ? "border-gold bg-gold/10 shadow-sm"
                    : "border-sand bg-cream hover:border-mid"
                )}
              >
                <div className="p-4">
                  <MarketJobCard
                    job={job}
                    compact
                    canBid={can(persona, "jobs.bid")}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="lg:sticky lg:top-24">
            <MarketMapPreview jobs={sorted} selectedId={selectedId} />
          </div>
        </div>
      )}
    </div>
  );
}

function MarketJobCard({
  job,
  compact,
  canBid,
}: {
  job: Job;
  compact?: boolean;
  canBid: boolean;
}) {
  const dist = Math.round(distanceKmFromAnchor(job) * 10) / 10;
  const bids = bidsForJob(job.id).length;
  const countdown = bidCountdownLabel(job.bidDeadline);

  const accessory = (
    <span className="flex flex-wrap items-center gap-2">
      <Badge tone="outline" className="font-normal">
        ~{dist} km
      </Badge>
      {countdown ? (
        <Badge tone="forest" className="bg-forest/90 font-normal !normal-case text-cream">
          {countdown}
        </Badge>
      ) : null}
      {bids > 0 ? (
        <Badge tone="outline" className="font-normal">
          {bids} bid{bids === 1 ? "" : "s"}
        </Badge>
      ) : null}
    </span>
  );

  if (compact) {
    return (
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-mid">
              {job.category} · ~{dist} km
            </p>
            <p className="font-semibold text-forest">{job.title}</p>
            <p className="mt-1 line-clamp-2 text-[13px] text-stone">
              {job.description}
            </p>
          </div>
          {countdown ? (
            <span className="shrink-0 rounded-md bg-warm px-2 py-1 text-[10px] font-semibold text-forest">
              {countdown}
            </span>
          ) : null}
        </div>
        <div
          className="mt-3 flex flex-wrap gap-2"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <Button asChild size="sm" variant="outline">
            <Link href={`/jobs/${job.id}`}>Details</Link>
          </Button>
          {canBid ? (
            <Button asChild size="sm">
              <Link href={`/jobs/${job.id}/bid`}>Place bid</Link>
            </Button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <JobListCard
        job={job}
        href={`/jobs/${job.id}`}
        dense
        accessory={accessory}
      />
      <div className="flex flex-wrap gap-2 px-1">
        <Button asChild size="sm" variant="outline">
          <Link href={`/jobs/${job.id}`}>View job</Link>
        </Button>
        {canBid ? (
          <Button asChild size="sm">
            <Link href={`/jobs/${job.id}/bid`}>Place bid</Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function MarketMapPreview({
  jobs,
  selectedId,
}: {
  jobs: Job[];
  selectedId: string | null;
}) {
  const bounds = {
    minLat: 52.05,
    maxLat: 52.2,
    minLng: -106.75,
    maxLng: -106.55,
  };

  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-sand/60 bg-warm/40 px-4 py-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
          Map preview
        </p>
        <p className="text-[12px] text-mid">
          Illustrative layout — wire Mapbox in Phase C for live tiles.
        </p>
      </div>
      <div className="relative aspect-[4/3] bg-gradient-to-br from-mint/80 via-cream to-spring/30">
        <div className="absolute inset-0 opacity-40">
          <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
            <defs>
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path
                  d="M 10 0 L 0 0 0 10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.3"
                  className="text-mid/20"
                />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />
          </svg>
        </div>
        {jobs.map((job) => {
          const x =
            ((job.location.lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) *
            100;
          const y =
            (1 -
              (job.location.lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) *
            100;
          const active = job.id === selectedId;
          return (
            <span
              key={job.id}
              title={job.title}
              className={cn(
                "pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-md",
                active
                  ? "border-gold bg-danger scale-125"
                  : "border-cream bg-mid"
              )}
              style={{
                left: `${Math.min(96, Math.max(4, x))}%`,
                top: `${Math.min(92, Math.max(8, y))}%`,
              }}
            />
          );
        })}
      </div>
    </Card>
  );
}

function bidCountdownLabel(deadline?: string): string | null {
  if (!deadline) return null;
  const ms = new Date(deadline).getTime() - Date.now();
  if (ms <= 0) return "Closing soon";
  const m = Math.floor(ms / 60000);
  if (m < 60) return `${m}m left`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h}h left`;
  const d = Math.floor(h / 24);
  return `${d}d left`;
}

function applyMarketFilters(
  jobs: Job[],
  opts: {
    category: ServiceCategory | "all";
    budget: BudgetBand;
    distance: DistanceBand;
    query: string;
  }
): Job[] {
  let out = jobs;
  if (opts.category !== "all") {
    out = out.filter((j) => j.category === opts.category);
  }
  switch (opts.budget) {
    case "quote":
      out = out.filter((j) => j.pricingMode === "quote");
      break;
    case "under150":
      out = out.filter(
        (j) => j.pricingMode !== "quote" && j.budget > 0 && j.budget < 150
      );
      break;
    case "150to400":
      out = out.filter(
        (j) => j.pricingMode !== "quote" && j.budget >= 150 && j.budget <= 400
      );
      break;
    case "over400":
      out = out.filter((j) => j.pricingMode !== "quote" && j.budget > 400);
      break;
    default:
      break;
  }
  if (opts.distance !== "all") {
    const max = Number.parseInt(opts.distance, 10);
    out = out.filter((j) => distanceKmFromAnchor(j) <= max);
  }
  const q = opts.query.trim().toLowerCase();
  if (q) {
    out = out.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        j.location.addressLine.toLowerCase().includes(q) ||
        j.location.label.toLowerCase().includes(q) ||
        `${j.customer.firstName} ${j.customer.lastName}`
          .toLowerCase()
          .includes(q)
    );
  }
  return out;
}

function sortMarketJobs(jobs: Job[], mode: SortMode): Job[] {
  const copy = [...jobs];
  if (mode === "nearest") {
    copy.sort(
      (a, b) => distanceKmFromAnchor(a) - distanceKmFromAnchor(b)
    );
  } else if (mode === "budget") {
    copy.sort((a, b) => {
      const score = (j: Job) =>
        j.pricingMode === "quote" ? -1 : j.budget;
      return score(b) - score(a);
    });
  } else {
    copy.sort((a, b) => {
      const ta = a.bidDeadline
        ? new Date(a.bidDeadline).getTime()
        : Number.MAX_SAFE_INTEGER;
      const tb = b.bidDeadline
        ? new Date(b.bidDeadline).getTime()
        : Number.MAX_SAFE_INTEGER;
      return ta - tb;
    });
  }
  return copy;
}
