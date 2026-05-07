"use client";

import { notFound, useParams } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import { canOpenTeamMessenger } from "@/lib/mock/messages";
import { MessagingWorkspace } from "@/components/messages/messaging-workspace";

/**
 * Internal team / support threads (not booking-scoped). Customer booking
 * chats use `/messages/[bookingId]` instead.
 */
export default function TeamThreadPage() {
  const params = useParams<{ threadId: string }>();
  const threadId = params?.threadId;
  const { persona, user } = useAuth();

  if (!threadId || !persona || !user) return null;

  const gate = canOpenTeamMessenger(persona, user.id, threadId);
  if (!gate.ok) notFound();

  return (
    <MessagingWorkspace
      persona={persona}
      userId={user.id}
      thread={gate.thread}
      job={null}
      activeInboxKey={gate.thread.id}
    />
  );
}
