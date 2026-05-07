import { notFound } from "next/navigation";

import { MessagesShell } from "@/components/communication/messages-shell";
import { MockStateBanner } from "@/components/mock/mock-state-banner";
import { AsyncSectionState } from "@/components/states/async-section-state";
import {
  getConversationDetail,
  getMessagesSnapshot,
} from "@/lib/api/mock/communication-service";
import { getMockControlsFromSearchParams } from "@/lib/mock-controls";
import type { PortalRole } from "@/types/portal";

type MessagesPageProps = {
  params: Promise<{ role: PortalRole }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function MessagesPage({
  params,
  searchParams,
}: MessagesPageProps) {
  const { role } = await params;
  const controls = getMockControlsFromSearchParams(await searchParams);
  let loadError: string | null = null;
  let snapshot: Awaited<ReturnType<typeof getMessagesSnapshot>> | null = null;

  try {
    snapshot = await getMessagesSnapshot(role, controls);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Unknown messages error.";
  }

  if (!snapshot) {
    return (
      <div className="space-y-6">
        <MockStateBanner controls={controls} />
        <AsyncSectionState
          title="Messages failed to load"
          description={loadError ?? "Unknown messages error."}
          tone="blocked"
        />
      </div>
    );
  }

  const activeConversation = await getConversationDetail(
    role,
    snapshot.activeConversationId,
    controls,
  );

  if (!activeConversation) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <MockStateBanner controls={controls} />
      <MessagesShell snapshot={snapshot} activeConversation={activeConversation} />
    </div>
  );
}
