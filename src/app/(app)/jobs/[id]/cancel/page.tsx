"use client";

import * as React from "react";
import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, XOctagon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  CANCEL_REASONS,
  cancellationPenaltyAmount,
  cancellationPolicyTier,
  cancelJobWithReason,
  findJobById,
  formatCurrency,
  statusLabel,
} from "@/lib/mock/jobs";
import type { JobCancellationReason } from "@/lib/mock/types";

/**
 * Cancellation flow (FR-3.11). Asks for a structured reason, previews the
 * policy penalty based on scheduled time / current status, and requires a
 * typed confirmation so nothing is cancelled by accident.
 */
export default function CancelJobPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const job = id ? findJobById(id) : undefined;

  const [reason, setReason] =
    React.useState<JobCancellationReason>("customer-unreachable");
  const [note, setNote] = React.useState("");
  const [confirmText, setConfirmText] = React.useState("");

  if (!id) return null;
  if (!job) notFound();

  const tier = cancellationPolicyTier(job);
  const penalty = cancellationPenaltyAmount(job, tier);
  const needsNote = reason === "other";
  const canSubmit =
    confirmText.trim().toUpperCase() === "CANCEL" &&
    (!needsNote || note.trim().length >= 5);

  function submit() {
    cancelJobWithReason(
      job!.id,
      reason,
      note.trim() || undefined,
      penalty || undefined
    );
    toast({
      tone: "gold",
      title: "Job cancelled",
      description: penalty
        ? `Policy penalty: ${formatCurrency(penalty, job!.currency)}. Applied to next settlement.`
        : "No penalty applied.",
    });
    router.push("/jobs");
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
        <Badge tone="danger">Cancel job</Badge>
      </div>

      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mid">
          {job.title} · {statusLabel(job.status)}
        </p>
        <h1 className="mt-1 font-serif text-[clamp(1.75rem,3vw,2.5rem)] leading-tight text-forest">
          Cancel this <em className="italic text-gold">job</em>?
        </h1>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-stone">
          Cancellations affect your reliability score and may carry a
          monetary penalty based on how close we are to the scheduled start.
          Only cancel if there&apos;s no way to recover the job — otherwise
          reach out to the customer first.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card className="p-6">
          <Field
            label="Reason for cancellation"
            hint="Picking an accurate reason protects your rating and trains the matcher."
          >
            <RadioGroup
              name="cancel-reason"
              value={reason}
              onChange={(v) => setReason(v as JobCancellationReason)}
              options={CANCEL_REASONS.map((r) => ({
                value: r.value,
                label: r.label,
                description: r.hint,
              }))}
            />
          </Field>

          {needsNote ? (
            <Field
              label="Details (required)"
              className="mt-5"
              hint="A few words help our support team validate the cancellation."
            >
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={4}
                placeholder="E.g. I fell ill this morning and can't safely reach the site."
                invalid={note.length > 0 && note.trim().length < 5}
              />
            </Field>
          ) : (
            <Field
              label="Additional notes (optional)"
              className="mt-5"
            >
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="Anything our support team should know."
              />
            </Field>
          )}

          <Field
            label={`Type "CANCEL" to confirm`}
            className="mt-5"
            hint="Belt + braces so nothing is cancelled by mistake."
          >
            <Input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="CANCEL"
              aria-label="Confirmation keyword"
            />
          </Field>
        </Card>

        <div className="flex flex-col gap-5">
          <Card className="p-5">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-mid">
              Policy preview
            </p>
            <div className="mt-3 flex items-center gap-3 rounded-lg border border-sand bg-warm/40 p-3">
              <span
                aria-hidden
                className="grid h-10 w-10 place-items-center rounded-full bg-warning/25 text-[#7a5a00]"
              >
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7a5a00]">
                  Tier · {tier.threshold}
                </p>
                <p className="mt-0.5 text-[13.5px] font-semibold text-forest">
                  {tier.penaltyPct}% penalty
                </p>
              </div>
            </div>
            <p className="mt-3 text-[12.5px] leading-relaxed text-stone">
              {tier.description}
            </p>
            <dl className="mt-4 space-y-2 text-[13px]">
              <Row label="Job budget">
                {formatCurrency(job.budget, job.currency)}
                {job.pricingMode === "hourly" ? " / hr" : ""}
              </Row>
              <Row label="Estimated penalty">
                <span
                  className={
                    penalty > 0
                      ? "font-semibold text-danger"
                      : "font-semibold text-[#0a7a0a]"
                  }
                >
                  {penalty > 0
                    ? `-${formatCurrency(penalty, job.currency)}`
                    : "No charge"}
                </span>
              </Row>
              <Row label="Reliability hit">
                <span className="text-stone">
                  {tier.penaltyPct === 0
                    ? "None"
                    : tier.penaltyPct >= 40
                    ? "Significant"
                    : tier.penaltyPct >= 25
                    ? "Moderate"
                    : "Minor"}
                </span>
              </Row>
            </dl>
          </Card>

          <Card className="p-5 text-[12.5px] leading-relaxed text-mid">
            <p className="font-semibold text-forest">Before you cancel</p>
            <ul className="mt-2 list-disc space-y-1 pl-4 marker:text-gold">
              <li>Message the customer to see if rescheduling works.</li>
              <li>
                Reassign to a teammate (company admin) instead of outright
                cancelling.
              </li>
              <li>Contact support if there&apos;s a safety concern.</li>
            </ul>
          </Card>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button asChild variant="outline">
          <Link href={`/jobs/${job.id}/track`}>Back</Link>
        </Button>
        <Button variant="danger" onClick={submit} disabled={!canSubmit}>
          <XOctagon className="h-4 w-4" />
          Cancel job
        </Button>
      </div>
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-mid">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
