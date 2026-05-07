"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { Job } from "@/lib/mock/types";
import { acceptOffer, rejectOffer, REJECT_REASONS } from "@/lib/mock/jobs";
import type { JobRejectReason } from "@/lib/mock/jobs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Countdown } from "@/components/ui/countdown";
import { toast } from "@/components/ui/toast";

/**
 * Inline accept/reject controls for an `offered` job. Matches FR-3.5
 * (5-minute acceptance window) and FR-3.6 (reject with reason).
 *
 * Displayed as an attention-getting banner directly under the hero.
 */
export function AcceptRejectBar({
  job,
  assigneeId,
}: {
  job: Job;
  assigneeId: string;
}) {
  const router = useRouter();
  const [showReject, setShowReject] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [reason, setReason] = React.useState<JobRejectReason>(
    "schedule-conflict"
  );
  const [note, setNote] = React.useState("");
  // Snapshot once on mount — calling Date.now() in a memo deps=[] is
  // still flagged by react-hooks/purity, so we use a lazy state initializer.
  const [deadline] = React.useState<string>(() =>
    new Date(Date.now() + 5 * 60 * 1000).toISOString()
  );

  function doAccept() {
    acceptOffer(job.id, assigneeId);
    toast({
      tone: "success",
      title: "Offer accepted",
      description: "Job is on your schedule. Get ready to roll.",
    });
    setShowConfirm(false);
    router.refresh();
  }

  function doReject() {
    rejectOffer(job.id, reason, note || undefined);
    toast({
      tone: "gold",
      title: "Offer declined",
      description: "The job has been returned to the market.",
    });
    setShowReject(false);
    router.push("/jobs");
    router.refresh();
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-gold/40 bg-gradient-to-r from-gold/10 via-gold/5 to-transparent p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7a6221]">
            Direct offer
          </p>
          <p className="mt-1 text-sm text-forest">
            Accept this offer to lock in the booking, or decline with a reason
            so we can route it to someone else.
          </p>
        </div>
        <Countdown target={deadline} label="Respond within" />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="primary" onClick={() => setShowConfirm(true)}>
          Accept offer
        </Button>
        <Button variant="outline" onClick={() => setShowReject(true)}>
          Decline
        </Button>
      </div>

      {showConfirm ? (
        <Modal
          title="Confirm acceptance"
          onClose={() => setShowConfirm(false)}
        >
          <p className="text-sm text-mid">
            Once you accept, the customer will be notified and the job is
            locked to you. Cancelling after this point counts toward your
            reliability score and may trigger the published cancellation
            policy.
          </p>
          <div className="mt-5 flex items-center justify-end gap-3">
            <Button variant="outline" onClick={() => setShowConfirm(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={doAccept}>
              Yes, accept
            </Button>
          </div>
        </Modal>
      ) : null}

      {showReject ? (
        <Modal title="Decline this offer" onClose={() => setShowReject(false)}>
          <p className="text-sm text-mid">
            Picking an honest reason helps our matcher send better work your
            way. This is never shown to the customer.
          </p>
          <div className="mt-4 grid gap-2">
            {REJECT_REASONS.map((r) => (
              <label
                key={r.value}
                className={`flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm transition-colors ${
                  reason === r.value
                    ? "border-gold bg-gold/10 text-forest"
                    : "border-sand/70 bg-cream text-mid hover:border-mid"
                }`}
              >
                <input
                  type="radio"
                  className="sr-only"
                  checked={reason === r.value}
                  onChange={() => setReason(r.value)}
                />
                <span
                  aria-hidden
                  className={`h-4 w-4 rounded-full border-2 ${
                    reason === r.value
                      ? "border-gold bg-gold"
                      : "border-sand bg-cream"
                  }`}
                />
                <span className="flex-1">
                  <span className="font-medium text-forest">{r.label}</span>
                  {r.hint ? (
                    <span className="ml-2 text-xs text-mid">{r.hint}</span>
                  ) : null}
                </span>
              </label>
            ))}
          </div>
          {reason === "other" ? (
            <Textarea
              className="mt-3"
              placeholder="Tell us a bit more (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
          ) : null}
          <div className="mt-5 flex items-center justify-end gap-3">
            <Button variant="outline" onClick={() => setShowReject(false)}>
              Back
            </Button>
            <Button variant="danger" onClick={doReject}>
              Decline offer
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  React.useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-sand/70 bg-cream p-6 shadow-xl"
      >
        <h3 className="font-serif text-xl text-forest">{title}</h3>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  );
}
