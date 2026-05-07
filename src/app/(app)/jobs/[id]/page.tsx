"use client";

import * as React from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import {
  bidsForJob,
  findJobById,
  formatCurrency,
} from "@/lib/mock/jobs";
import type { Job } from "@/lib/mock/types";
import { JobDetailHero } from "@/components/jobs/job-detail-hero";
import { JobActionRail } from "@/components/jobs/job-action-rail";
import { AcceptRejectBar } from "@/components/jobs/accept-reject-bar";
import { BidStatusChip } from "@/components/jobs/bid-status-chip";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function JobDetailPage() {
  const { persona, user } = useAuth();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  // Re-render when the overlay changes (bid placed, status flipped).
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    const handler = () => setTick((n) => n + 1);
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);
  // Touch `tick` so the deps linter is happy and React resolves state.
  void tick;

  if (!id) return null;
  if (!persona || !user) return null;

  const job = findJobById(id);
  if (!job) {
    // Using notFound() gives Next's standard 404 treatment.
    notFound();
  }

  const bids = bidsForJob(job.id);
  const myBid = bids.find((b) => b.providerId === user.id);

  return (
    <div className="flex flex-col gap-5">
      <BackRow jobTitle={job.title} />

      {job.status === "offered" && job.assignedTo === user.id ? (
        <div id="respond">
          <AcceptRejectBar job={job} assigneeId={user.id} />
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div className="flex flex-col gap-5">
          <JobDetailHero job={job} />

          <LocationCard job={job} />

          {myBid ? (
            <Card className="p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-mid">
                    Your bid
                  </p>
                  <p className="mt-1 font-serif text-2xl text-forest">
                    {formatCurrency(myBid.amount, job.currency)}
                  </p>
                  {myBid.message ? (
                    <p className="mt-1 max-w-prose text-sm text-mid">
                      “{myBid.message}”
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <BidStatusChip status={myBid.status} />
                  {myBid.status === "pending" ? (
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/jobs/${job.id}/bid/${myBid.id}`}>
                        Modify or withdraw
                      </Link>
                    </Button>
                  ) : null}
                </div>
              </div>
            </Card>
          ) : null}

          <Card className="p-5" id="bids">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-mid">
                Bids · {bids.length}
              </p>
              {(job.status === "open" || job.status === "bidding") && !myBid ? (
                <Button asChild variant="primary" size="sm">
                  <Link href={`/jobs/${job.id}/bid`}>Place a bid</Link>
                </Button>
              ) : null}
            </div>
            {bids.length === 0 ? (
              <p className="mt-3 text-sm text-mid">
                No bids yet. Be the first in.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-sand/60">
                {bids.map((b) => (
                  <li
                    key={b.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-semibold text-forest">
                        {formatCurrency(b.amount, job.currency)}
                      </p>
                      {b.providerId === user.id ? (
                        <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-gold">
                          Your bid
                        </p>
                      ) : (
                        <p className="mt-0.5 text-xs text-mid">
                          Provider · {b.providerId.slice(-4)}
                        </p>
                      )}
                    </div>
                    <BidStatusChip status={b.status} />
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {job.photos.length > 0 ? (
            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-mid">
                Customer photos
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {job.photos.slice(0, 6).map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element -- placeholder mock images
                  <img
                    key={i}
                    src={src}
                    alt=""
                    className="aspect-video w-full rounded-md object-cover"
                  />
                ))}
              </div>
            </Card>
          ) : null}
        </div>

        <JobActionRail job={job} persona={persona} />
      </div>
    </div>
  );
}

function BackRow({ jobTitle }: { jobTitle: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Link
        href="/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-gold"
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          className="h-3.5 w-3.5"
          aria-hidden
        >
          <path
            d="M12 8H4m0 0 3-3m-3 3 3 3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Back to jobs
      </Link>
      <Badge tone="sand" className="hidden sm:inline-flex">
        {jobTitle}
      </Badge>
    </div>
  );
}

function LocationCard({ job }: { job: Job }) {
  const dt = new Date(job.scheduledFor);
  const when = dt.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <Card className="overflow-hidden p-0" id="map">
      <div
        aria-hidden
        className="relative h-40 w-full bg-gradient-to-br from-forest/20 via-leaf/20 to-sand/40"
      >
        <div className="absolute inset-0 grid place-items-center">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-forest text-cream shadow-md">
            <svg viewBox="0 0 16 16" fill="none" className="h-5 w-5">
              <path
                d="M8 14s5-4.35 5-8a5 5 0 0 0-10 0c0 3.65 5 8 5 8Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <circle
                cx="8"
                cy="6"
                r="1.7"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            </svg>
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest/70 to-transparent p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-cream/80">
            Map preview
          </p>
          <p className="text-sm font-semibold text-cream">
            {job.location.label}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand/60 p-5">
        <div>
          <p className="text-sm font-semibold text-forest">
            {job.location.addressLine}
          </p>
          <p className="text-xs text-mid">
            {job.location.city}, {job.location.region} ·{" "}
            {job.location.postalCode}
          </p>
          <p className="mt-1 text-xs text-mid">{when}</p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link
            href={`https://www.google.com/maps/search/?api=1&query=${job.location.lat},${job.location.lng}`}
            target="_blank"
            rel="noreferrer"
          >
            Open in Maps
          </Link>
        </Button>
      </div>
    </Card>
  );
}
