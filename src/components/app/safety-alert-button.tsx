"use client";

import * as React from "react";
import { LifeBuoy, ShieldAlert, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";

/**
 * Floating safety-alert FAB. Only visible on job-execution surfaces in real
 * usage, but the Phase A version mounts under the app shell so we can test
 * the interaction everywhere. Tapping opens a calm dialog with Call 911 /
 * Send safety alert / Cancel options.
 */
export function SafetyAlertButton({
  className,
}: {
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [note, setNote] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const submit = async () => {
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 600));
    setSubmitting(false);
    setOpen(false);
    setNote("");
    toast({
      tone: "success",
      title: "Safety alert sent",
      description:
        "A Servygo safety advisor will call you within 2 minutes. Your GPS is being shared.",
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open safety tools"
        style={{
          bottom: "calc(5rem + env(safe-area-inset-bottom))",
        }}
        className={cn(
          "fixed right-4 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full bg-danger text-white shadow-[0_16px_40px_rgba(255,30,60,0.35)] transition-transform hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2 lg:!bottom-6",
          className
        )}
      >
        <ShieldAlert className="h-5 w-5" />
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Safety tools"
        description="Use this if you feel unsafe at a site, a customer is hostile, or something feels wrong. We'll call you back and can dispatch support."
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              type="button"
              onClick={() => setOpen(false)}
            >
              <X className="h-4 w-4" /> Cancel
            </Button>
            <Button type="button" onClick={submit} disabled={submitting}>
              <ShieldAlert className="h-4 w-4" />
              {submitting ? "Sending…" : "Send safety alert"}
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="rounded-xl border border-danger/30 bg-danger/5 p-4">
            <p className="flex items-center gap-2 font-semibold text-[#8c1028]">
              <ShieldAlert className="h-4 w-4" /> In immediate danger?
            </p>
            <p className="mt-1 text-[13px] leading-[1.55] text-stone">
              Dial emergency services directly — Servygo Safety handles
              follow-up, not emergency response.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href="tel:911"
                className="inline-flex items-center gap-2 rounded-pill bg-danger px-4 py-2 text-[13px] font-semibold text-white"
              >
                <LifeBuoy className="h-4 w-4" /> Call 911
              </a>
              <a
                href="tel:+18005550199"
                className="inline-flex items-center gap-2 rounded-pill border border-sand bg-cream px-4 py-2 text-[13px] font-semibold text-forest hover:border-mid"
              >
                Call Servygo Safety · 1-800-555-0199
              </a>
            </div>
          </div>
          <Field
            label="What's happening?"
            hint="Optional — helps the advisor prep before calling back."
          >
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Describe the situation in a sentence or two…"
            />
          </Field>
        </div>
      </Modal>
    </>
  );
}
