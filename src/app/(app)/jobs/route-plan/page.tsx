"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDownUp, Clock4, GripVertical, MapPinned, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import {
  applyRouteOrder,
  routePlanForUser,
  statusLabel,
} from "@/lib/mock/jobs";
import type { Job } from "@/lib/mock/types";

/**
 * Today's multi-job route planner (FR-13). Left column shows the current
 * sequence; right column shows a greedy nearest-neighbour suggestion. The
 * user can toggle "Apply suggested order" to persist it to this day's
 * overlay, and a simple map placeholder illustrates the route.
 */
export default function RoutePlanPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [tick, setTick] = React.useState(0);

  const userId = user?.id ?? "";
  const plan = React.useMemo(
    () => routePlanForUser(userId),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `tick` forces re-eval after apply
    [userId, tick]
  );

  if (!user) return null;

  const currentJobs = orderJobs(plan.jobs, plan.currentOrderIds);
  const suggestedJobs = orderJobs(plan.jobs, plan.suggestedOrderIds);
  const saved = orderEquals(plan.currentOrderIds, plan.suggestedOrderIds);
  const delta = Math.round((plan.totalDistanceKm - plan.suggestedDistanceKm) * 10) / 10;

  function applySuggested(on: boolean) {
    if (!on) return;
    applyRouteOrder(userId, plan.suggestedOrderIds);
    toast({
      tone: "success",
      title: "Suggested order applied",
      description:
        delta > 0
          ? `Saves about ${delta} km versus your current sequence.`
          : "Your route has been updated.",
    });
    setTick((n) => n + 1);
    router.refresh();
  }

  function resetOrder() {
    applyRouteOrder(userId, plan.jobs.map((j) => j.id));
    setTick((n) => n + 1);
    toast({ tone: "gold", title: "Reverted to schedule order" });
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mid">
            Today&apos;s plan
          </p>
          <h1 className="mt-1 font-serif text-[clamp(1.75rem,3vw,2.5rem)] leading-tight text-forest">
            Route <em className="italic text-gold">optimisation</em>
          </h1>
          <p className="mt-2 max-w-prose text-sm leading-relaxed text-stone">
            We sequence your scheduled jobs by nearest-neighbour driving
            distance, pinning any job you&apos;re already en route to or
            working on. Applied orders persist for today only.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="sand">{plan.jobs.length} stops</Badge>
          <Badge tone={saved ? "success" : "gold"}>
            {saved ? "On suggested" : "Has diff"}
          </Badge>
        </div>
      </header>

      {plan.jobs.length === 0 ? (
        <Card className="p-8 text-center text-stone">
          <MapPinned className="mx-auto h-6 w-6 text-mid" />
          <p className="mt-3 font-semibold text-forest">
            Nothing on the schedule today
          </p>
          <p className="mx-auto mt-1 max-w-md text-[13px] leading-relaxed">
            Any scheduled, en-route, or in-progress jobs will show up here.
            Browse the market to grab something new.
          </p>
          <Button asChild variant="primary" className="mt-4">
            <Link href="/jobs?tab=available">Browse market</Link>
          </Button>
        </Card>
      ) : (
        <>
          <Card className="p-5">
            <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto]">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-mid">
                  Distance comparison
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <span className="rounded-md border border-sand bg-warm/40 px-3 py-1.5 text-[12.5px]">
                    Current · <strong className="text-forest">{plan.totalDistanceKm} km</strong>
                  </span>
                  <ArrowDownUp className="h-3.5 w-3.5 text-mid" />
                  <span className="rounded-md border border-leaf/40 bg-leaf/10 px-3 py-1.5 text-[12.5px] text-[#2f5c12]">
                    Suggested · <strong>{plan.suggestedDistanceKm} km</strong>
                  </span>
                  {delta > 0 ? (
                    <span className="rounded-pill bg-gold/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#7a6221]">
                      Save {delta} km
                    </span>
                  ) : null}
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-sand bg-cream px-4 py-3">
                <Sparkles className="h-4 w-4 text-gold" />
                <div>
                  <p className="text-[13px] font-semibold text-forest">
                    Apply suggested order
                  </p>
                  <p className="text-[11.5px] text-stone">
                    Persists for today; you can revert anytime.
                  </p>
                </div>
                <Switch
                  checked={saved}
                  onChange={(e) => applySuggested(e.currentTarget.checked)}
                  aria-label="Apply suggested order"
                />
              </div>
            </div>
          </Card>

          <RouteMapPreview jobs={suggestedJobs} />

          <div className="grid gap-5 lg:grid-cols-2">
            <SequenceColumn
              title="Current order"
              subtitle="What you're running now"
              jobs={currentJobs}
              distance={plan.totalDistanceKm}
              tone="sand"
              action={
                <Button variant="outline" size="sm" onClick={resetOrder}>
                  Reset to schedule
                </Button>
              }
            />
            <SequenceColumn
              title="Suggested order"
              subtitle="Nearest-neighbour optimisation"
              jobs={suggestedJobs}
              distance={plan.suggestedDistanceKm}
              tone="leaf"
              emphasised
            />
          </div>
        </>
      )}
    </div>
  );
}

function SequenceColumn({
  title,
  subtitle,
  jobs,
  distance,
  action,
  tone,
  emphasised,
}: {
  title: string;
  subtitle: string;
  jobs: Job[];
  distance: number;
  action?: React.ReactNode;
  tone: "sand" | "leaf";
  emphasised?: boolean;
}) {
  return (
    <Card
      className={`p-5 ${
        emphasised ? "border-leaf/40 bg-leaf/5" : ""
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-mid">
            {title}
          </p>
          <p className="mt-1 font-serif text-lg text-forest">{subtitle}</p>
          <p className="mt-1 text-[12px] text-stone">Total · {distance} km</p>
        </div>
        {action}
      </div>

      <ol className="mt-4 space-y-2.5">
        {jobs.map((job, idx) => (
          <li key={job.id}>
            <Link
              href={`/jobs/${job.id}/track`}
              className="group flex items-center gap-3 rounded-xl border border-sand bg-cream px-3 py-3 transition-colors hover:border-gold"
            >
              <span
                aria-hidden
                className={`grid h-9 w-9 flex-none place-items-center rounded-full text-[13px] font-semibold ${
                  tone === "leaf"
                    ? "bg-leaf/20 text-[#2f5c12]"
                    : "bg-warm text-forest"
                }`}
              >
                {idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-semibold text-forest">
                  {job.title}
                </p>
                <p className="truncate text-[11.5px] text-stone">
                  {job.location.label} · {job.location.addressLine}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-mid">
                  <Clock4 className="h-3 w-3" />
                  {formatTime(job.scheduledFor)} · {job.estimatedDurationMin} min
                </p>
              </div>
              <Badge tone={toneFor(job)}>{statusLabel(job.status)}</Badge>
              <GripVertical
                aria-hidden
                className="h-4 w-4 text-stone opacity-0 transition-opacity group-hover:opacity-100"
              />
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function RouteMapPreview({ jobs }: { jobs: Job[] }) {
  if (jobs.length === 0) return null;
  return (
    <Card className="overflow-hidden p-0">
      <div
        aria-hidden
        className="relative h-52 w-full bg-gradient-to-br from-forest/25 via-leaf/20 to-sand/50"
      >
        <svg
          viewBox="0 0 600 200"
          className="absolute inset-0 h-full w-full"
          preserveAspectRatio="none"
          role="img"
          aria-label="Route preview"
        >
          <defs>
            <linearGradient id="route-trail" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#c8a44a" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#2f5c12" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <path
            d={pathFor(jobs)}
            stroke="url(#route-trail)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {jobs.map((j, idx) => {
            const [cx, cy] = coordsFor(idx, jobs.length);
            return (
              <g key={j.id}>
                <circle cx={cx} cy={cy} r="12" fill="#0e3321" />
                <text
                  x={cx}
                  y={cy + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#f6ecd8"
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="border-t border-sand/60 px-5 py-3 text-[11.5px] text-stone">
        Route preview is illustrative — live Mapbox preview ships with Phase C.
      </div>
    </Card>
  );
}

function orderJobs(jobs: Job[], order: string[]): Job[] {
  const map = new Map(jobs.map((j) => [j.id, j] as const));
  const ordered: Job[] = [];
  for (const id of order) {
    const j = map.get(id);
    if (j) {
      ordered.push(j);
      map.delete(id);
    }
  }
  // Any jobs not in the order list get appended to avoid losing them.
  for (const j of map.values()) ordered.push(j);
  return ordered;
}

function orderEquals(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((id, i) => id === b[i]);
}

function toneFor(
  job: Job
): "forest" | "gold" | "leaf" | "warning" | "success" | "sand" {
  switch (job.status) {
    case "enroute":
    case "arrived":
    case "inProgress":
      return "leaf";
    case "paused":
      return "warning";
    case "awaitingConfirm":
      return "gold";
    case "scheduled":
      return "forest";
    default:
      return "sand";
  }
}

function pathFor(jobs: Job[]): string {
  if (jobs.length === 0) return "";
  const pts = jobs.map((_, i) => coordsFor(i, jobs.length));
  return (
    pts
      .map(([x, y], i) => (i === 0 ? `M${x},${y}` : `L${x},${y}`))
      .join(" ")
  );
}

function coordsFor(idx: number, total: number): [number, number] {
  const margin = 40;
  const w = 600 - margin * 2;
  const x = total === 1 ? 300 : margin + (w * idx) / (total - 1);
  const y = 60 + Math.sin((idx + 1) * 1.4) * 60 + idx * (total > 4 ? 4 : 10);
  return [Math.round(x), Math.round(Math.max(30, Math.min(170, y)))];
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}
