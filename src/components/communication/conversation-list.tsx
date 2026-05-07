import type { ConversationSummary } from "@/types/portal";

type ConversationListProps = {
  conversations: ConversationSummary[];
  activeConversationId: string;
};

export function ConversationList({
  conversations,
  activeConversationId,
}: ConversationListProps) {
  return (
    <div className="space-y-3">
      {conversations.map((conversation) => (
        <div
          key={conversation.id}
          className={`rounded-[20px] border px-4 py-4 ${
            conversation.id === activeConversationId
              ? "border-[var(--leaf)] bg-white"
              : "border-[var(--linen)] bg-[var(--warm)]"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[var(--forest)]">
                {conversation.participantName}
              </p>
              <p className="mt-1 text-sm leading-6 text-[var(--stone)]">
                {conversation.contextLabel}
              </p>
            </div>
            {conversation.unread ? (
              <span className="rounded-full bg-[var(--pale)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--forest)]">
                Unread
              </span>
            ) : null}
          </div>
          <p className="mt-3 text-sm leading-6 text-[var(--stone)]">
            {conversation.lastMessage}
          </p>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
            {conversation.updatedAt}
          </p>
        </div>
      ))}
    </div>
  );
}
