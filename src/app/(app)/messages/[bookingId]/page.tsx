"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import {
  bookingMessagingClosedReason,
  canOpenBookingMessenger,
} from "@/lib/mock/messages";
import { findJobById, jobsForPersona } from "@/lib/mock/jobs";
import type { Job } from "@/lib/mock/types";
import type { ProviderPersona } from "@/lib/auth/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MessagingWorkspace } from "@/components/messages/messaging-workspace";

function canSeeJob(
  persona: ProviderPersona,
  userId: string,
  job: Job
): boolean {
  return jobsForPersona(persona, userId).some((j) => j.id === job.id);
}

export default function BookingMessagesPage() {
  const params = useParams<{ bookingId: string }>();
  const bookingId = params?.bookingId;
  const { persona, user } = useAuth();

  if (!bookingId || !persona || !user) return null;

  const gate = canOpenBookingMessenger(persona, user.id, bookingId);

  if (gate.ok) {
    return (
      <MessagingWorkspace
        persona={persona}
        userId={user.id}
        thread={gate.thread}
        job={gate.job}
        activeInboxKey={bookingId}
      />
    );
  }

  if (gate.reason === "not-found") notFound();

  if (gate.reason === "forbidden") notFound();

  const job = findJobById(bookingId);
  if (!job || !canSeeJob(persona, user.id, job)) notFound();

  const note = bookingMessagingClosedReason(job.status);

  return (
    <Card className="max-w-lg p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mid">
        Messaging closed
      </p>
      <h2 className="mt-2 font-serif text-xl text-forest">{job.title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-stone">
        {note ??
          "Customer messaging is not available for this booking."}
      </p>
      <p className="mt-3 text-sm text-stone">
        Need help?{" "}
        <Link href="/support" className="font-semibold text-forest underline">
          Contact support
        </Link>
        .
      </p>
      <Button asChild variant="primary" className="mt-5">
        <Link href="/jobs">Back to jobs</Link>
      </Button>
    </Card>
  );
}
