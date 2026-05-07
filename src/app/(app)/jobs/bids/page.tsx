"use client";

import * as React from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import {
  allJobs,
  bidsByProvider,
  formatCurrency,
} from "@/lib/mock/jobs";
import { JobsTabs } from "@/components/jobs/jobs-tabs";
import { BidStatusChip } from "@/components/jobs/bid-status-chip";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function MyBidsPage() {
  const { persona, user } = useAuth();
  const [tab, setTab] = React.useState<"active" | "past">("active");

  if (!persona || !user) return null;

  // Workers can't bid; send them back home-ish.
  if (!can(persona, "jobs.bid")) {
    return (
      <Card className="p-8 text-center">
        <p className="font-serif text-xl text-forest">Bidding isn&apos;t part of your role</p>
        <p className="mt-2 text-sm text-mid">
          Your dispatcher handles the bidding for jobs you work on. Head to the
          queue to pick up what&apos;s assigned to you.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/jobs">Go to my jobs</Link>
        </Button>
      </Card>
    );
  }

  const myBids = bidsByProvider(user.id);
  const jobsById = new Map(allJobs().map((j) => [j.id, j]));

  const active = myBids.filter((b) => b.status === "pending");
  const past = myBids.filter((b) => b.status !== "pending");
  const list = tab === "active" ? active : past;

  return (
    <div className="flex flex-col gap-5">
      <JobsTabs persona={persona} active="bids" />

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTab("active")}
          className={chip(tab === "active")}
        >
          Active · {active.length}
        </button>
        <button
          type="button"
          onClick={() => setTab("past")}
          className={chip(tab === "past")}
        >
          Past · {past.length}
        </button>
      </div>

      {list.length === 0 ? (
        <Card className="grid place-items-center gap-2 p-10 text-center">
          <p className="font-serif text-xl text-forest">
            {tab === "active" ? "No active bids" : "No past bids yet"}
          </p>
          <p className="max-w-md text-sm text-mid">
            {tab === "active"
              ? "When you place a bid on an open-market job, you'll see it here with its live status."
              : "Accepted, rejected, and withdrawn bids live here so you can learn what worked."}
          </p>
          {tab === "active" ? (
            <Button asChild variant="outline" className="mt-2">
              <Link href="/market">Browse the market</Link>
            </Button>
          ) : null}
        </Card>
      ) : (
        <ul className="grid gap-3">
          {list.map((b) => {
            const job = jobsById.get(b.jobId);
            return (
              <li key={b.id}>
                <Card className="flex flex-wrap items-start justify-between gap-3 p-5">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-mid">
                      {job?.category?.toUpperCase() ?? "JOB"}
                    </p>
                    <p className="mt-1 truncate font-serif text-lg text-forest">
                      {job?.title ?? "Untitled job"}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-mid">
                      {job?.location.label}
                      {job?.scheduledFor
                        ? ` · ${new Date(job.scheduledFor).toLocaleString(
                            undefined,
                            {
                              month: "short",
                              day: "numeric",
                              hour: "numeric",
                              minute: "2-digit",
                            }
                          )}`
                        : ""}
                    </p>
                    {b.message ? (
                      <p className="mt-2 line-clamp-2 max-w-prose text-sm text-mid">
                        “{b.message}”
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <p className="font-serif text-2xl text-forest">
                      {formatCurrency(b.amount, job?.currency ?? "CAD")}
                    </p>
                    <BidStatusChip status={b.status} />
                    <div className="flex gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/jobs/${b.jobId}/bid/${b.id}`}>
                          Manage
                        </Link>
                      </Button>
                      <Button asChild variant="subtle" size="sm">
                        <Link href={`/jobs/${b.jobId}`}>View job</Link>
                      </Button>
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function chip(active: boolean) {
  return (
    "rounded-pill border px-3 py-1 text-[12px] font-semibold transition-colors " +
    (active
      ? "border-gold bg-gold/15 text-forest"
      : "border-sand bg-cream text-mid hover:border-mid")
  );
}
