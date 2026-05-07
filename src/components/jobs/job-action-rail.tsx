import Link from "next/link";
import type { Job } from "@/lib/mock/types";
import type { ProviderPersona } from "@/lib/auth/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/**
 * Sticky rail of per-status actions shown alongside the detail hero on
 * `/jobs/[id]`. Links into sub-flows (bid, assign, track) and surfaces
 * the right contextual helper text for each status.
 *
 * This is pure presentational — the actual state transitions live in
 * dedicated modals / pages; we just link / gate them here.
 */
export function JobActionRail({
  job,
  persona,
}: {
  job: Job;
  persona: ProviderPersona;
}) {
  const actions = actionsFor(job, persona);
  return (
    <Card className="p-5 md:sticky md:top-24">
      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-mid">
        What&apos;s next
      </p>
      <p className="mt-2 text-sm text-forest">{helperFor(job)}</p>
      <div className="mt-4 grid gap-2">
        {actions.map((a) => (
          <Button
            key={a.label}
            asChild={!!a.href}
            variant={a.variant ?? "outline"}
            className="justify-between"
          >
            {a.href ? (
              <Link href={a.href}>
                <span>{a.label}</span>
                <IconArrow className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <span>{a.label}</span>
            )}
          </Button>
        ))}
        {actions.length === 0 ? (
          <p className="text-xs text-mid">
            No further actions for this status.
          </p>
        ) : null}
      </div>
    </Card>
  );
}

type RailAction = {
  label: string;
  href?: string;
  variant?: "primary" | "outline" | "forest" | "subtle" | "danger";
};

function actionsFor(job: Job, persona: ProviderPersona): RailAction[] {
  switch (job.status) {
    case "open":
      return [
        { label: "Place a bid", href: `/jobs/${job.id}/bid`, variant: "primary" },
        ...(persona === "company"
          ? [{ label: "Assign to worker", href: `/jobs/${job.id}/assign` }]
          : []),
        { label: "View on map", href: `/jobs/${job.id}#map` },
      ];
    case "bidding":
      return [
        { label: "Update my bid", href: `/jobs/${job.id}/bid`, variant: "primary" },
        { label: "Browse competing bids", href: `/jobs/${job.id}#bids` },
      ];
    case "offered":
      return [
        { label: "Accept offer", variant: "primary", href: `/jobs/${job.id}#respond` },
        { label: "Decline offer", variant: "danger", href: `/jobs/${job.id}#respond` },
        ...(persona === "company"
          ? [{ label: "Assign to worker", href: `/jobs/${job.id}/assign` }]
          : []),
      ];
    case "scheduled":
      return [
        { label: "Open cockpit", href: `/jobs/${job.id}/track`, variant: "primary" },
        ...(persona === "company"
          ? [{ label: "Reassign", href: `/jobs/${job.id}/assign` }]
          : []),
        { label: "Message customer", href: `/messages/${job.id}` },
      ];
    case "enroute":
    case "arrived":
    case "inProgress":
    case "paused":
      return [
        { label: "Open cockpit", href: `/jobs/${job.id}/track`, variant: "primary" },
        { label: "Message customer", href: `/messages/${job.id}` },
      ];
    case "awaitingConfirm":
      return [
        {
          label: "Waiting on customer",
          href: `/jobs/${job.id}/awaiting-confirm`,
          variant: "primary",
        },
        { label: "Message customer", href: `/messages/${job.id}` },
      ];
    case "completed":
      return [
        { label: "View earnings", href: `/earnings/jobs/${job.id}` },
        { label: "View review", href: `/reviews?job=${job.id}` },
      ];
    case "cancelled":
    case "disputed":
      return [
        ...(persona === "company"
          ? [{ label: "Reassignment log", href: `/jobs/${job.id}/reassignments` }]
          : []),
        { label: "Contact support", href: `/support?topic=${job.id}` },
      ];
  }
}

function helperFor(job: Job): string {
  switch (job.status) {
    case "open":
      return "This is on the open market. Bid before the window closes or assign it to a worker.";
    case "bidding":
      return "You're in the running. Watch the bid list for activity — you can still modify or withdraw.";
    case "offered":
      return "A customer picked you. Respond within 5 minutes so the offer doesn't expire.";
    case "scheduled":
      return "Locked in. Use the cockpit to mark yourself en route when you set off.";
    case "enroute":
      return "You're on your way. Keep the customer updated from the cockpit.";
    case "arrived":
      return "On site — capture before photos and start the work timer when ready.";
    case "inProgress":
      return "Job in progress. Upload before/after photos for proof of work.";
    case "paused":
      return "Paused — resume from the cockpit when you're ready to continue.";
    case "awaitingConfirm":
      return "Submitted. Waiting for the customer to confirm — auto-confirms in 24h.";
    case "completed":
      return "Nice work. Earnings clear after the customer confirms (or auto-confirms in 24h).";
    case "cancelled":
      return "This job is cancelled. No further action needed.";
    case "disputed":
      return "A dispute is open. Our support team will be in touch shortly.";
  }
}

function IconArrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="M4 8h8m0 0-3-3m3 3-3 3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
