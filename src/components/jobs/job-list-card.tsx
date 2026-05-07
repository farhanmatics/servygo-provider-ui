import Link from "next/link";
import type { Job } from "@/lib/mock/types";
import { formatCurrency } from "@/lib/mock/jobs";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";
import { JobStatusBadge } from "./job-status-badge";

type Props = {
  job: Job;
  /** Optional extra chip (e.g. your bid amount, distance, ETA). */
  accessory?: React.ReactNode;
  href?: string;
  /** Tight variant shrinks paddings so a long list feels scannable. */
  dense?: boolean;
};

/** Compact list/card used on /jobs, /market, and dashboard rails. */
export function JobListCard({ job, accessory, href, dense }: Props) {
  const body = (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-mid">
            <span>{formatCategory(job.category)}</span>
            <span aria-hidden>•</span>
            <span>{formatWhen(job.scheduledFor)}</span>
          </div>
          <h3 className="mt-1 truncate text-base font-semibold text-forest">
            {job.title}
          </h3>
        </div>
        <JobStatusBadge status={job.status} />
      </div>

      <p className="line-clamp-2 text-sm text-mid">{job.description}</p>

      <div className="flex flex-wrap items-center gap-3 pt-1 text-[13px] text-mid">
        <span className="inline-flex items-center gap-1.5">
          <IconPin className="h-3.5 w-3.5" />
          <span className="truncate max-w-[200px]">{job.location.label}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <IconClock className="h-3.5 w-3.5" />
          <span>{formatDuration(job.estimatedDurationMin)}</span>
        </span>
        {job.pricingMode === "quote" ? (
          <span className="inline-flex items-center gap-1.5 font-semibold text-forest">
            <IconTag className="h-3.5 w-3.5" />
            Quote requested
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-semibold text-forest">
            <IconTag className="h-3.5 w-3.5" />
            {formatCurrency(job.budget, job.currency)}
            {job.pricingMode === "hourly" ? <span className="text-[11px] font-normal text-mid">/ hr</span> : null}
          </span>
        )}
        {accessory}
      </div>
    </div>
  );

  const card = (
    <Card
      className={cn(
        dense ? "p-4" : "p-5",
        href &&
          "cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-spring hover:shadow-md focus-within:border-spring"
      )}
    >
      {body}
    </Card>
  );

  if (!href) return card;
  return (
    <Link href={href} className="block focus:outline-none">
      {card}
    </Link>
  );
}

/* ------------------------------------------------------------------ *
 * tiny helpers (format + icons) — kept local to avoid over-sharing   *
 * ------------------------------------------------------------------ */

function formatCategory(c: string): string {
  return c
    .split(/[-_\s]+/g)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function formatWhen(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  const hh = d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  if (sameDay) return `Today · ${hh}`;
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (
    d.getFullYear() === tomorrow.getFullYear() &&
    d.getMonth() === tomorrow.getMonth() &&
    d.getDate() === tomorrow.getDate()
  ) {
    return `Tomorrow · ${hh}`;
  }
  return `${d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  })} · ${hh}`;
}

function formatDuration(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (m === 0) return `${h} h`;
  return `${h}h ${m}m`;
}

function IconPin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="M8 14s5-4.35 5-8a5 5 0 0 0-10 0c0 3.65 5 8 5 8Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="6" r="1.7" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function IconClock({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 4.5V8l2.5 1.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconTag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="M2 3.5A1.5 1.5 0 0 1 3.5 2H7l6.5 6.5a1.5 1.5 0 0 1 0 2.1l-3.9 3.9a1.5 1.5 0 0 1-2.1 0L1 8V3.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="5.2" cy="5.2" r="1" fill="currentColor" />
    </svg>
  );
}
