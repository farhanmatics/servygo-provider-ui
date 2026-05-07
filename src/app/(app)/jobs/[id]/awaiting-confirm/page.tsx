"use client";

import * as React from "react";
import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import { ArrowLeft, Bell, CheckCircle2, Clock4 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Countdown } from "@/components/ui/countdown";
import { toast } from "@/components/ui/toast";
import { customerConfirm, findJobById } from "@/lib/mock/jobs";

/**
 * Post-completion waiting room (FR-5.2). Tells the provider exactly what's
 * happening behind the scenes, with a live countdown to auto-confirm, a
 * nudge-customer affordance, and a demo-only "simulate customer confirms"
 * button so the happy path is reachable in the mock.
 */
export default function AwaitingConfirmPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const job = id ? findJobById(id) : undefined;

  // `Date.now()` is impure during render; snapshot once on first paint so the
  // fallback countdown target is stable across re-renders.
  const [nowIso] = React.useState(() => new Date().toISOString());
  const [fallbackAutoAt] = React.useState(() =>
    new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  );

  if (!id) return null;
  if (!job) notFound();

  const autoAt = job.autoConfirmAt ?? fallbackAutoAt;
  const awaitingAt = job.awaitingConfirmAt ?? nowIso;

  function nudge() {
    toast({
      tone: "gold",
      title: "Customer nudged",
      description: `${job!.customer.firstName} has been sent a reminder to confirm.`,
    });
  }

  function simulateConfirm() {
    customerConfirm(job!.id);
    toast({
      tone: "success",
      title: "Customer confirmed",
      description: "Earnings are now in clearing.",
    });
    router.push(`/jobs/${job!.id}`);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/jobs/${job.id}/track`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to cockpit
        </Link>
        <Badge tone="gold">Awaiting confirmation</Badge>
      </div>

      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mid">
          {job.title}
        </p>
        <h1 className="mt-1 font-serif text-[clamp(1.75rem,3vw,2.5rem)] leading-tight text-forest">
          Waiting for <em className="italic text-gold">{job.customer.firstName}</em> to confirm
        </h1>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-stone">
          You submitted this job {formatRelative(awaitingAt)}. Customers have
          24 hours to review — if they don&apos;t, the job auto-confirms and
          earnings move into clearing per FR-8 policy.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/30 bg-gold/5 p-4">
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className="grid h-10 w-10 place-items-center rounded-full bg-gold/20 text-[#7a6221]"
              >
                <Clock4 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#7a6221]">
                  Auto-confirms in
                </p>
                <p className="mt-0.5 font-serif text-2xl text-forest">
                  <Countdown target={autoAt} label="" />
                </p>
              </div>
            </div>
            <p className="max-w-xs text-[12px] leading-relaxed text-stone">
              Countdown reflects the 24-hour window (FR-5.2). Early
              confirmation from the customer accepts immediately.
            </p>
          </div>

          <ol className="mt-6 space-y-4">
            <Step
              label="You submitted the job"
              when={awaitingAt}
              state="done"
              detail={job.completionNotes ? `“${job.completionNotes}”` : "Completion notes captured."}
            />
            <Step
              label="Customer reviewing"
              state="current"
              detail={`Pinged ${job.customer.firstName} ${job.customer.lastName[0]}. — they can confirm or raise an issue.`}
            />
            <Step
              label="Auto-confirm if no response"
              when={autoAt}
              state="pending"
              detail="Earnings move into clearing if the 24h window lapses."
            />
            <Step
              label="Funds released"
              state="pending"
              detail="Subject to payout policy — typically same day for trusted pros."
            />
          </ol>
        </Card>

        <div className="flex flex-col gap-5">
          <Card className="p-5">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-mid">
              Keep things moving
            </p>
            <div className="mt-3 flex flex-col gap-2.5">
              <Button variant="outline" onClick={nudge}>
                <Bell className="h-4 w-4" />
                Nudge customer
              </Button>
              <Button asChild variant="subtle">
                <Link href={`/messages/${job.id}`}>Send a message</Link>
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-mid">
              Demo only
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-stone">
              In production, the customer confirms from their own app. Use
              this shortcut in the mock to simulate the happy path.
            </p>
            <Button
              variant="primary"
              className="mt-3 w-full"
              onClick={simulateConfirm}
            >
              <CheckCircle2 className="h-4 w-4" />
              Simulate confirmation
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Step({
  label,
  detail,
  when,
  state,
}: {
  label: string;
  detail?: string;
  when?: string;
  state: "done" | "current" | "pending";
}) {
  return (
    <li className="flex gap-4">
      <span
        aria-hidden
        className={`mt-1 grid h-6 w-6 flex-none place-items-center rounded-full border ${
          state === "done"
            ? "border-forest bg-forest text-cream"
            : state === "current"
            ? "border-gold bg-gold/20 text-[#7a6221]"
            : "border-sand bg-cream text-stone"
        }`}
      >
        {state === "done" ? (
          <CheckCircle2 className="h-3.5 w-3.5" />
        ) : state === "current" ? (
          <span className="h-1.5 w-1.5 rounded-full bg-gold motion-safe:animate-[pulseDot_1.6s_ease-in-out_infinite]" />
        ) : (
          <span className="h-1.5 w-1.5 rounded-full bg-sand" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[13.5px] font-semibold text-forest">{label}</p>
          {when ? (
            <span className="text-[11px] text-stone">{formatRelative(when)}</span>
          ) : null}
        </div>
        {detail ? (
          <p className="mt-1 text-[12.5px] leading-relaxed text-stone">
            {detail}
          </p>
        ) : null}
      </div>
    </li>
  );
}

function formatRelative(iso: string): string {
  try {
    const diff = new Date(iso).getTime() - Date.now();
    const abs = Math.abs(diff);
    const mins = Math.round(abs / 60_000);
    if (mins < 1) return "moments ago";
    if (mins < 60) return diff > 0 ? `in ${mins}m` : `${mins}m ago`;
    const hours = Math.round(mins / 60);
    if (hours < 24) return diff > 0 ? `in ${hours}h` : `${hours}h ago`;
    const days = Math.round(hours / 24);
    return diff > 0 ? `in ${days}d` : `${days}d ago`;
  } catch {
    return iso;
  }
}
