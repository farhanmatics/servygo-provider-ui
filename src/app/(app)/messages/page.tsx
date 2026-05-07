"use client";

import { useAuth } from "@/lib/auth/auth-provider";
import { MessagesInboxPanel } from "@/components/messages/messages-inbox-panel";

export default function MessagesPage() {
  const { persona, user } = useAuth();
  if (!persona || !user) return null;
  return <MessagesInboxPanel persona={persona} userId={user.id} />;
}
