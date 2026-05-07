import type { Job } from "@/lib/mock/types";
import { formatCurrency } from "@/lib/mock/jobs";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { JobStatusBadge } from "./job-status-badge";

/**
 * Top-of-detail-page hero: service, price, customer (masked), time.
 * Renders a compact two-column layout on md+ so the action rail can sit
 * alongside it naturally.
 */
export function JobDetailHero({ job }: { job: Job }) {
  const dt = new Date(job.scheduledFor);
  const when = dt.toLocaleString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  const durationH = Math.round((job.estimatedDurationMin / 60) * 10) / 10;
  const priceText =
    job.pricingMode === "quote"
      ? "Quote requested"
      : `${formatCurrency(job.budget, job.currency)}${
          job.pricingMode === "hourly" ? " / hr" : ""
        }`;

  return (
    <Card className="p-6 md:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-mid">
          <span>{prettyCategory(job.category)}</span>
          <span aria-hidden>•</span>
          <span>Posted {relativeTime(job.postedAt)}</span>
        </div>
        <JobStatusBadge status={job.status} />
      </div>

      <h1 className="mt-3 font-serif text-3xl leading-tight text-forest md:text-4xl">
        {job.title}
      </h1>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <Stat label="When" value={when} hint={`${durationH} h scheduled`} />
        <Stat
          label="Where"
          value={job.location.label}
          hint={`${job.location.addressLine}, ${job.location.city}`}
        />
        <Stat label="Budget" value={priceText} hint={pricingHint(job)} />
      </div>

      <div className="mt-6 flex items-center gap-3 rounded-lg border border-sand/60 bg-warm/40 px-4 py-3">
        <Avatar
          name={`${job.customer.firstName} ${job.customer.lastName}`}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-forest">
            {job.customer.firstName} {job.customer.lastName[0]}.
          </p>
          <p className="text-xs text-mid">
            ★ {job.customer.ratingAverage.toFixed(1)} ·{" "}
            {job.customer.ratingCount} reviews · {job.customer.phoneMasked}
          </p>
        </div>
        <span className="rounded-pill border border-sand/80 bg-cream px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-mid">
          Masked PII
        </span>
      </div>

      {job.description ? (
        <p className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-mid">
          {job.description}
        </p>
      ) : null}
    </Card>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-lg border border-sand/60 bg-cream px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-mid">
        {label}
      </p>
      <p className="mt-1 font-semibold text-forest">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-mid">{hint}</p> : null}
    </div>
  );
}

function prettyCategory(c: string) {
  return c
    .split(/[-_\s]+/g)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function pricingHint(job: Job) {
  switch (job.pricingMode) {
    case "fixed":
      return "Fixed price";
    case "hourly":
      return "Hourly";
    case "quote":
      return "Awaiting bid";
  }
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
