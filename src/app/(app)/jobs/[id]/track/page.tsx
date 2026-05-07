"use client";

import * as React from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { ArrowLeft, MapPinned } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { findJobById, isTrackingActive, statusLabel } from "@/lib/mock/jobs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { JobStateMachineBar } from "@/components/jobs/job-state-machine-bar";
import { JobLiveTimer } from "@/components/jobs/job-live-timer";
import { CockpitActionRail } from "@/components/jobs/cockpit-action-rail";
import { CockpitCustomerCard } from "@/components/jobs/cockpit-customer-card";
import { CockpitRouteCard } from "@/components/jobs/cockpit-route-card";
import { CockpitChatRail } from "@/components/jobs/cockpit-chat-rail";

/**
 * Live job cockpit (FR-5, FR-7). Orchestrates the execution state machine,
 * route + timer, evidence shortcuts, masked-call, chat rail, and cancellation
 * path around a single job for the assigned worker or pro.
 */
export default function JobCockpitPage() {
  const { user, persona } = useAuth();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    window.addEventListener("focus", h);
    return () => {
      window.removeEventListener("storage", h);
      window.removeEventListener("focus", h);
    };
  }, []);
  void tick;

  if (!id || !user || !persona) return null;

  const job = findJobById(id);
  if (!job) notFound();

  const tracking = isTrackingActive(job.status);
  const beforeCount = job.beforePhotos?.length ?? 0;
  const afterCount = job.afterPhotos?.length ?? 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/jobs/${job.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Job details
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="sand">{statusLabel(job.status)}</Badge>
          <Badge tone={tracking ? "leaf" : "outline"}>
            {tracking ? "Tracking on" : "Tracking off"}
          </Badge>
        </div>
      </div>

      <JobStateMachineBar job={job} />

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mid">
            Cockpit · {job.customer.firstName} {job.customer.lastName[0]}.
          </p>
          <h1 className="mt-1 font-serif text-[clamp(1.75rem,3vw,2.5rem)] leading-tight text-forest">
            {job.title}
          </h1>
          <p className="mt-1 text-sm text-stone">
            {job.location.addressLine}, {job.location.city} ·{" "}
            {formatDateTime(job.scheduledFor)}
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/jobs/route-plan">
            <MapPinned className="h-4 w-4" />
            Today&apos;s route plan
          </Link>
        </Button>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-5">
          <CockpitRouteCard
            job={job}
            etaMin={job.status === "enroute" ? 12 : undefined}
          />
          <JobLiveTimer job={job} />
          <EvidencePanel
            jobId={job.id}
            beforeCount={beforeCount}
            afterCount={afterCount}
          />
          <TrackingNotice active={tracking} />
        </div>

        <div className="flex flex-col gap-5">
          <CockpitActionRail job={job} />
          <CockpitCustomerCard job={job} />
          <CockpitChatRail job={job} />
        </div>
      </div>
    </div>
  );
}

function EvidencePanel({
  jobId,
  beforeCount,
  afterCount,
}: {
  jobId: string;
  beforeCount: number;
  afterCount: number;
}) {
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-mid">
            Evidence
          </p>
          <p className="mt-1 font-serif text-lg text-forest">
            Before &amp; after photos
          </p>
          <p className="mt-1 text-xs text-stone">
            Minimum 2 of each. Timestamp + GPS captured per photo
            (FR-7.5 / FR-7.6 / FR-7.7).
          </p>
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <EvidenceTile
          kind="before"
          count={beforeCount}
          href={`/jobs/${jobId}/photos/before`}
        />
        <EvidenceTile
          kind="after"
          count={afterCount}
          href={`/jobs/${jobId}/photos/after`}
        />
      </div>
    </Card>
  );
}

function EvidenceTile({
  kind,
  count,
  href,
}: {
  kind: "before" | "after";
  count: number;
  href: string;
}) {
  const ok = count >= 2;
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-3 rounded-xl border border-sand bg-warm/50 p-4 transition-colors hover:border-gold"
    >
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mid">
          {kind === "before" ? "Before" : "After"}
        </p>
        <p className="mt-1 font-serif text-xl text-forest">{count} photo{count === 1 ? "" : "s"}</p>
        <p className="mt-1 text-[11.5px] text-stone">
          {ok ? "Minimum met" : `Need ${2 - count} more to proceed`}
        </p>
      </div>
      <Badge tone={ok ? "success" : "warning"}>
        {ok ? "Ready" : "Pending"}
      </Badge>
    </Link>
  );
}

function TrackingNotice({ active }: { active: boolean }) {
  return (
    <Card
      className={`border p-4 text-[12.5px] ${
        active
          ? "border-leaf/40 bg-leaf/5 text-[#2f5c12]"
          : "border-sand bg-cream text-stone"
      }`}
    >
      <p className="font-semibold">
        {active ? "Location sharing is active" : "Location is not shared"}
      </p>
      <p className="mt-1 leading-relaxed">
        {active
          ? "Your location is shared only during En route and In progress (FR-7.1, FR-7.11). Sharing pauses automatically when you finish or cancel the job."
          : "We only share your location while you're en route or on the job. Outside those states, tracking is off."}
      </p>
    </Card>
  );
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}
