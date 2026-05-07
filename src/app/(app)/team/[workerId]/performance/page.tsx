"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { StarRating } from "@/components/ui/star-rating";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  teamMemberById,
  workerPerformanceBundle,
} from "@/lib/mock/team";
import {
  tierProgramLabel,
  monthlyPerformanceTrend,
} from "@/lib/mock/performance";

export default function TeamWorkerPerformancePage() {
  const params = useParams();
  const id = typeof params.workerId === "string" ? params.workerId : "";

  const member = teamMemberById(id);
  if (!member) notFound();

  const { snapshot, reviews } = workerPerformanceBundle(member.id);
  const trend = monthlyPerformanceTrend(member.id, 6);
  const maxJ = Math.max(1, ...trend.map((t) => t.completedJobs));

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <ButtonBack id={member.id} />
      <Card className="p-6">
        <h2 className="font-serif text-xl text-forest">
          {member.firstName}&apos;s performance
        </h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {snapshot.ratingCount > 0 ? (
            <>
              <span className="font-serif text-3xl">{snapshot.rating.toFixed(1)}</span>
              <StarRating value={snapshot.rating} size="lg" />
            </>
          ) : (
            <span className="text-stone">No ratings yet</span>
          )}
          <Badge tone="gold">{tierProgramLabel(snapshot.rankingTier)}</Badge>
        </div>
        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <Stat label="Completed jobs" value={String(snapshot.completedJobs)} />
          <Stat
            label="On-time"
            value={`${Math.round(snapshot.onTimePct * 100)}%`}
          />
          <Stat
            label="Median response"
            value={`${snapshot.responseMedianMin} min`}
          />
          <Stat label="Streak" value={`${snapshot.streakDays} d`} />
        </dl>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold text-forest">Throughput trend</h3>
        <div className="mt-4 flex h-32 items-end gap-2">
          {trend.map((t) => (
            <div key={t.month} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full max-w-[40px] rounded-t bg-gold/75"
                style={{
                  height: `${Math.max(10, (t.completedJobs / maxJ) * 100)}%`,
                }}
              />
              <span className="text-[10px] text-stone">{t.month.slice(5)}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold text-forest">Latest reviews</h3>
        <ul className="mt-3 flex flex-col gap-3">
          {reviews.map((r) => (
            <li key={r.id} className="rounded-lg border border-sand/70 bg-warm/25 p-3">
              <StarRating value={r.stars} size="sm" />
              <p className="mt-1 font-medium text-forest">{r.authorName}</p>
              {r.comment ? (
                <p className="text-sm text-stone">{r.comment}</p>
              ) : null}
            </li>
          ))}
        </ul>
        <Link
          href="/performance/reviews"
          className="mt-4 inline-block text-sm font-semibold text-gold hover:underline"
        >
          Open full reviews module
        </Link>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-sand/60 px-3 py-2">
      <dt className="text-[11px] font-semibold uppercase text-stone">{label}</dt>
      <dd className="font-serif text-lg text-forest">{value}</dd>
    </div>
  );
}

function ButtonBack({ id }: { id: string }) {
  return (
    <Link
      href={`/team/${id}`}
      className="text-sm font-semibold text-forest hover:text-gold"
    >
      ← Back to profile
    </Link>
  );
}
