"use client";

import * as React from "react";
import { MessageSquare, PhoneCall, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MaskedCallModal } from "@/components/messages/masked-call-modal";
import type { Job } from "@/lib/mock/types";

/**
 * Customer panel shown on the live cockpit. Surfaces the masked name + rating
 * and offers a masked-call modal (FR-7.10) and in-job chat link.
 */
export function CockpitCustomerCard({ job }: { job: Job }) {
  const [showCall, setShowCall] = React.useState(false);

  return (
    <Card className="p-5">
      <div className="flex items-center gap-3">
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
            {job.customer.ratingCount} reviews
          </p>
        </div>
        <span
          aria-hidden
          className="grid h-8 w-8 place-items-center rounded-full border border-sand bg-warm/60 text-mid"
          title="Customer PII is masked"
        >
          <ShieldCheck className="h-4 w-4" />
        </span>
      </div>

      <p className="mt-3 text-[12px] leading-relaxed text-stone">
        Calls and SMS run through Servygo — your personal number is never
        shared with the customer.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button
          variant="forest"
          onClick={() => setShowCall(true)}
          aria-label="Call customer (masked)"
        >
          <PhoneCall className="h-4 w-4" />
          Call
        </Button>
        <Button asChild variant="outline">
          <Link href={`/messages/${job.id}`} aria-label="Open chat">
            <MessageSquare className="h-4 w-4" />
            Chat
          </Link>
        </Button>
      </div>

      <MaskedCallModal
        open={showCall}
        onClose={() => setShowCall(false)}
        phoneMasked={job.customer.phoneMasked}
        contextLabel={job.title}
      />
    </Card>
  );
}
