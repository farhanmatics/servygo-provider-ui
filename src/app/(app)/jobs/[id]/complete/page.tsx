"use client";

import * as React from "react";
import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import { findJobById, markAwaitingConfirm } from "@/lib/mock/jobs";
import type { Job } from "@/lib/mock/types";

/**
 * Completion step (FR-5.1, FR-7.8). Captures the provider's completion notes
 * and requires at least 2 before + 2 after photos before submission. Submit
 * flips the job into `awaitingConfirm` and routes the user into the
 * customer-confirm waiting room.
 */
export default function CompleteJobPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const job: Job | undefined = id ? findJobById(id) : undefined;
  const [notes, setNotes] = React.useState(job?.completionNotes ?? "");
  const [ack, setAck] = React.useState(false);

  if (!id) return null;
  if (!job) notFound();

  const beforeCount = job.beforePhotos?.length ?? 0;
  const afterCount = job.afterPhotos?.length ?? 0;
  const evidenceOk = beforeCount >= 2 && afterCount >= 2;
  const canSubmit = evidenceOk && ack && notes.trim().length >= 5;

  function submit() {
    markAwaitingConfirm(job!.id, notes.trim());
    toast({
      tone: "success",
      title: "Submitted for confirmation",
      description: "Customer has been notified. Auto-confirms in 24 hours.",
    });
    router.push(`/jobs/${job!.id}/awaiting-confirm`);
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
        <Badge tone="gold">Completion</Badge>
      </div>

      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mid">
          {job.title}
        </p>
        <h1 className="mt-1 font-serif text-[clamp(1.75rem,3vw,2.5rem)] leading-tight text-forest">
          Finish <em className="italic text-gold">&amp; submit</em>
        </h1>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-stone">
          Once you submit, the customer is prompted to confirm. If they
          don&apos;t respond within 24 hours, the job auto-confirms and
          earnings move into clearing (FR-5.2).
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card className="p-6">
          <Field
            label="Completion notes"
            hint="A short summary of what you did, any follow-ups, or items the customer should know."
          >
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={7}
              placeholder="E.g. Deep cleaned kitchen + two bathrooms. Noticed a loose faucet handle — flagged to customer."
              invalid={notes.length > 0 && notes.trim().length < 5}
            />
          </Field>

          <div className="mt-5 rounded-xl border border-sand bg-warm/40 p-4">
            <Checkbox
              id="ack"
              checked={ack}
              onChange={(e) => setAck(e.currentTarget.checked)}
              label="I confirm the work matches the agreed scope and before/after photos are a true representation of the site."
            />
          </div>
        </Card>

        <div className="flex flex-col gap-5">
          <Card className="p-5">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-mid">
              Evidence check
            </p>
            <ul className="mt-3 space-y-2 text-[13px]">
              <EvidenceRow
                label="Before photos"
                count={beforeCount}
                href={`/jobs/${job.id}/photos/before`}
              />
              <EvidenceRow
                label="After photos"
                count={afterCount}
                href={`/jobs/${job.id}/photos/after`}
              />
            </ul>
            {!evidenceOk ? (
              <p className="mt-3 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-[11.5px] text-[#7a5a00]">
                At least 2 before and 2 after photos are required before
                submission.
              </p>
            ) : null}
          </Card>

          <Card className="p-5 text-[12.5px] text-mid">
            <p className="font-semibold text-forest">What happens next</p>
            <ol className="mt-2 list-decimal space-y-1 pl-4 marker:text-gold">
              <li>Customer is pinged to confirm the job.</li>
              <li>If they confirm, earnings clear per FR-8 policy.</li>
              <li>
                If there&apos;s no response in 24h, the job auto-confirms.
              </li>
            </ol>
          </Card>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button asChild variant="outline">
          <Link href={`/jobs/${job.id}/track`}>Cancel</Link>
        </Button>
        <Button variant="primary" onClick={submit} disabled={!canSubmit}>
          <CheckCircle2 className="h-4 w-4" />
          Submit for confirmation
        </Button>
      </div>
    </div>
  );
}

function EvidenceRow({
  label,
  count,
  href,
}: {
  label: string;
  count: number;
  href: string;
}) {
  const ok = count >= 2;
  return (
    <li className="flex items-center justify-between gap-3 rounded-md border border-sand bg-cream px-3 py-2">
      <div>
        <p className="font-medium text-forest">{label}</p>
        <p className="text-[11.5px] text-stone">
          {count} attached · minimum 2
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge tone={ok ? "success" : "warning"}>
          {ok ? "OK" : "Add more"}
        </Badge>
        <Link
          href={href}
          className="text-[12px] font-semibold text-forest hover:text-gold"
        >
          Open
        </Link>
      </div>
    </li>
  );
}
