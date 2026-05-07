import type { ConversationDetail, MessagesSnapshot } from "@/types/portal";

import { ConversationList } from "@/components/communication/conversation-list";
import { MessageComposer } from "@/components/communication/message-composer";
import { MessageThread } from "@/components/communication/message-thread";

type MessagesShellProps = {
  snapshot: MessagesSnapshot;
  activeConversation: ConversationDetail;
};

export function MessagesShell({
  snapshot,
  activeConversation,
}: MessagesShellProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-[28px] bg-[linear-gradient(135deg,var(--forest),var(--olive))] px-6 py-6 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
          Communication workspace
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-4xl leading-none sm:text-5xl">
          {snapshot.title}
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[rgba(253,250,242,0.82)]">
          {snapshot.summary}
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-4">
          <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
            <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
              Queue overview
            </h3>
            <p className="mt-4 text-2xl font-semibold text-[var(--forest)]">
              {snapshot.unreadCount}
            </p>
            <p className="mt-3 text-sm leading-7 text-[var(--stone)]">
              {snapshot.escalationNote}
            </p>
          </div>

          <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
            <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
              Conversations
            </h3>
            <div className="mt-4">
              <ConversationList
                conversations={snapshot.conversations}
                activeConversationId={snapshot.activeConversationId}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <MessageThread conversation={activeConversation} />
          <MessageComposer hint={activeConversation.composerHint} />
        </div>
      </section>
    </div>
  );
}
