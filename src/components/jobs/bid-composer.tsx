"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { Job, JobBid } from "@/lib/mock/types";
import {
  bidsForJob,
  formatCurrency,
  modifyBid,
  placeBid,
  withdrawBid,
} from "@/lib/mock/jobs";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { BidStatusChip } from "./bid-status-chip";

type Props = {
  job: Job;
  providerId: string;
  /** If provided, the composer opens in "edit" mode on that bid. */
  existingBid?: JobBid;
};

/**
 * Form for placing / editing a bid plus a rail summarising the
 * competition. Lives on /jobs/[id]/bid and /jobs/[id]/bid/[bidId].
 */
export function BidComposer({ job, providerId, existingBid }: Props) {
  const router = useRouter();
  const [amount, setAmount] = React.useState<string>(
    existingBid ? String(existingBid.amount) : ""
  );
  const [message, setMessage] = React.useState(existingBid?.message ?? "");
  const [submitting, setSubmitting] = React.useState(false);

  const competitorBids = bidsForJob(job.id).filter(
    (b) => b.providerId !== providerId
  );
  const lowCompetitor = competitorBids.reduce<number | null>(
    (lo, b) => (lo === null ? b.amount : Math.min(lo, b.amount)),
    null
  );

  const parsed = Number.parseFloat(amount);
  const valid = Number.isFinite(parsed) && parsed > 0;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setSubmitting(true);
    if (existingBid) {
      modifyBid(existingBid.id, { amount: parsed, message });
      toast({
        tone: "success",
        title: "Bid updated",
        description: "The customer will see your new offer shortly.",
      });
    } else {
      const bid = placeBid(job.id, providerId, parsed, message || undefined);
      toast({
        tone: "success",
        title: "Bid submitted",
        description: `You offered ${formatCurrency(
          bid.amount,
          job.currency
        )}. We'll notify you when the customer replies.`,
      });
    }
    setTimeout(() => {
      setSubmitting(false);
      router.push(`/jobs/${job.id}`);
      router.refresh();
    }, 200);
  }

  function onWithdraw() {
    if (!existingBid) return;
    withdrawBid(existingBid.id);
    toast({
      tone: "gold",
      title: "Bid withdrawn",
      description: "You can still place a new bid before the deadline.",
    });
    router.push(`/jobs/${job.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 md:grid-cols-[1fr_280px]">
      <Card className="p-6">
        <h2 className="font-serif text-xl text-forest">
          {existingBid ? "Modify your bid" : "Place a bid"}
        </h2>
        <p className="mt-1 text-sm text-mid">
          {job.pricingMode === "quote"
            ? "The customer is accepting quotes. Offer a price you'd be happy to deliver at."
            : `The customer posted ${formatCurrency(
                job.budget,
                job.currency
              )}${
                job.pricingMode === "hourly" ? " per hour" : ""
              }. Stand out with a fair offer.`}
        </p>

        <div className="mt-5 grid gap-5">
          <label className="grid gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-mid">
              Your price ({job.currency})
            </span>
            <div className="relative">
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-4 grid place-items-center text-mid"
              >
                $
              </span>
              <Input
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                className="pl-8"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                required
              />
            </div>
          </label>

          <label className="grid gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-mid">
              Note to customer <span className="text-mid/70">(optional)</span>
            </span>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Why you're the right pick — availability, experience, or any assumptions baked into the price."
              rows={4}
            />
          </label>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-info/30 bg-info/5 px-4 py-3 text-sm text-forest">
          <div className="flex items-start gap-2">
            <IconInfo className="mt-0.5 h-4 w-4 text-info" />
            <p>
              A <strong>10% deposit</strong> is held from accepted bids until
              job completion (FR-6.9). Funds are released on customer
              confirmation.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          {existingBid?.status === "pending" ? (
            <Button type="button" variant="outline" onClick={onWithdraw}>
              Withdraw bid
            </Button>
          ) : null}
          <Button
            type="submit"
            variant="primary"
            disabled={!valid || submitting}
          >
            {existingBid ? "Save changes" : "Submit bid"}
          </Button>
        </div>
      </Card>

      <Card className="p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-mid">
          Competing bids
        </p>
        {competitorBids.length === 0 ? (
          <p className="mt-2 text-sm text-mid">
            No other bids yet. You&apos;re first in — a thoughtful message helps.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {competitorBids.slice(0, 4).map((b) => (
              <li
                key={b.id}
                className="rounded-md border border-sand/60 bg-warm/40 px-3 py-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-forest">
                    {formatCurrency(b.amount, job.currency)}
                  </p>
                  <BidStatusChip status={b.status} />
                </div>
                <p className="mt-0.5 text-[11px] text-mid">
                  {relativeTime(b.submittedAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
        {lowCompetitor !== null ? (
          <p className="mt-4 rounded-md bg-sand/30 px-3 py-2 text-xs text-forest">
            Lowest right now: <strong>{formatCurrency(lowCompetitor, job.currency)}</strong>.
          </p>
        ) : null}
      </Card>
    </form>
  );
}

function IconInfo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 7v4M8 5v.01"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}
