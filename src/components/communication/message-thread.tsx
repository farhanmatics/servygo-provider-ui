import type { ConversationDetail } from "@/types/portal";

type MessageThreadProps = {
  conversation: ConversationDetail;
};

const authorTone = {
  customer: "bg-white text-[var(--body)]",
  provider: "bg-[var(--pale)] text-[var(--forest)]",
  worker: "bg-[var(--pale)] text-[var(--forest)]",
  system: "bg-[rgba(12,21,9,0.08)] text-[var(--stone)]",
};

export function MessageThread({ conversation }: MessageThreadProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Active thread
      </h3>
      <p className="mt-3 text-sm leading-7 text-[var(--stone)]">
        {conversation.statusNote}
      </p>

      <div className="mt-5 space-y-3">
        {conversation.messages.map((message) => (
          <div
            key={message.id}
            className={`rounded-[20px] px-4 py-4 ${authorTone[message.author]}`}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em]">
                {message.author}
              </p>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] opacity-70">
                {message.sentAt}
              </p>
            </div>
            <p className="mt-2 text-sm leading-7">{message.text}</p>
            {message.attachments?.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {message.attachments.map((attachment) => (
                  <span
                    key={attachment.label}
                    className="rounded-full border border-[var(--linen)] bg-[var(--warm)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--forest)]"
                  >
                    {attachment.state}: {attachment.label}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
