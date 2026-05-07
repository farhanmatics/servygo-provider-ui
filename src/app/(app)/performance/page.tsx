"use client";

import * as React from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/auth-provider";
import {
  monthlyPerformanceTrend,
  performanceSnapshotForUser,
  ratingsForProvider,
  tierProgramLabel,
} from "@/lib/mock/performance";
import { Card } from "@/components/ui/card";
import { StarRating } from "@/components/ui/star-rating";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function PerformanceOverviewPage() {
  const { user } = useAuth();
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  if (!user) return null;

  const snap = performanceSnapshotForUser(user.id);
  const trend = monthlyPerformanceTrend(user.id, 6);
  const recent = ratingsForProvider(user.id).slice(0, 3);
  const maxJobs = Math.max(1, ...trend.map((t) => t.completedJobs));

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <Card className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone">
                Customer rating (FR-10.1)
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="font-serif text-4xl text-forest">
                  {snap.ratingCount > 0 ? snap.rating.toFixed(1) : "—"}
                </span>
                <StarRating
                  value={snap.ratingCount > 0 ? snap.rating : 0}
                  size="lg"
                />
              </div>
              <p className="mt-1 text-sm text-stone">
                From {snap.ratingCount} verified review
                {snap.ratingCount === 1 ? "" : "s"}
              </p>
            </div>
            <Badge tone="gold" className="shrink-0">
              Tier · {tierProgramLabel(snap.rankingTier)}
            </Badge>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Jobs completed" value={String(snap.completedJobs)} />
            <Stat
              label="On-time arrival"
              value={`${Math.round(snap.onTimePct * 100)}%`}
            />
            <Stat
              label="Accept offers / bids"
              value={`${Math.round(snap.acceptanceRate * 100)}%`}
            />
            <Stat
              label="Median response"
              value={`${snap.responseMedianMin} min`}
            />
            <Stat
              label="Cancellation rate"
              value={`${Math.round(snap.cancellationRate * 100)}%`}
            />
            <Stat label="Streak (days)" value={String(snap.streakDays)} />
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-6">
          <div>
            <p className="font-semibold text-forest">Quick links</p>
            <p className="mt-2 text-sm text-stone">
              Jump into reviews, month-over-month KPIs, or Trust &amp; Safety
              flags on your account.
            </p>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <Button asChild variant="outline">
              <Link href="/performance/reviews">All reviews</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/performance/metrics">Metrics deep-dive</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/performance/flags">Trust flags</Link>
            </Button>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg text-forest">
              Completed jobs trend
            </h2>
            <p className="mt-1 text-sm text-stone">
              Last 6 months (mock series derived from your snapshot).
            </p>
          </div>
        </div>
        <div className="mt-6 flex h-40 items-end gap-2 sm:gap-3">
          {trend.map((t) => (
            <div
              key={t.month}
              className="flex flex-1 flex-col items-center gap-2"
            >
              <div
                className="w-full max-w-[48px] rounded-t-md bg-gold/80"
                style={{
                  height: `${Math.max(8, (t.completedJobs / maxJobs) * 100)}%`,
                  minHeight: 8,
                }}
                title={`${t.month}: ${t.completedJobs} jobs`}
              />
              <span className="text-[10px] font-semibold text-stone">
                {t.month.slice(5)}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {recent.length > 0 ? (
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-lg text-forest">Recent reviews</h2>
            <Button asChild variant="link" className="text-gold">
              <Link href="/performance/reviews">View all</Link>
            </Button>
          </div>
          <ul className="mt-4 flex flex-col gap-3">
            {recent.map((r) => (
              <li
                key={r.id}
                className="rounded-xl border border-sand/70 bg-warm/25 px-4 py-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StarRating value={r.stars} size="sm" />
                  <span className="text-[12px] text-stone">
                    {new Date(r.createdAt).toLocaleDateString(undefined, {
                      dateStyle: "medium",
                    })}
                  </span>
                </div>
                <p className="mt-2 text-[15px] text-forest">{r.authorName}</p>
                {r.comment ? (
                  <p className="mt-1 text-sm text-stone">{r.comment}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-sand/60 bg-cream px-3 py-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-stone">
        {label}
      </p>
      <p className="mt-1 font-serif text-xl text-forest">{value}</p>
    </div>
  );
}
