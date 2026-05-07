"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ImagePlus,
  MapPin,
  MoreHorizontal,
  PhoneCall,
  Send,
  Sparkles,
} from "lucide-react";
import type { ProviderPersona } from "@/lib/auth/types";
import type { ChatMessage, Job, MessageThread } from "@/lib/mock/types";
import {
  inboxForPersona,
  inboxThreadHref,
  markThreadRead,
  messagesForThread,
  sendChatMessage,
  type InboxSegment,
} from "@/lib/mock/messages";
import { statusLabel } from "@/lib/mock/jobs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MaskedCallModal } from "./masked-call-modal";
import { QuickRepliesDrawer } from "./quick-replies-drawer";

type Props = {
  persona: ProviderPersona;
  userId: string;
  thread: MessageThread;
  /** When set, shows the job context rail (customer booking threads). */
  job: Job | null;
  /** Highlights this thread in the left column. */
  activeInboxKey: string;
};

/**
 * 3-column desktop layout: inbox strip / chat / optional job rail (FR-9.6,
 * FR-9.7). Single column on small screens with back to full inbox.
 */
export function MessagingWorkspace({
  persona,
  userId,
  thread,
  job,
  activeInboxKey,
}: Props) {
  const [tick, setTick] = React.useState(0);
  const [segment, setSegment] = React.useState<InboxSegment>("all");
  const [search, setSearch] = React.useState("");
  const [draft, setDraft] = React.useState("");
  const [callOpen, setCallOpen] = React.useState(false);
  const [quickOpen, setQuickOpen] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    markThreadRead(thread.id);
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, [thread.id]);

  void tick;

  const inboxRows = inboxForPersona(persona, userId, segment, search);
  const msgs = messagesForThread(thread.id);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs.length, thread.id]);

  const other = thread.participants.find((p) => p.id !== userId);
  const phoneMasked = job?.customer.phoneMasked ?? "";
  const displayName = other?.name ?? "Conversation";

  function send(body: string, attachments?: ChatMessage["attachments"]) {
    const text = body.trim();
    if (!text && !attachments?.length) return;
    sendChatMessage({
      threadId: thread.id,
      senderId: userId,
      body: text,
      attachments,
    });
    setDraft("");
    setTick((n) => n + 1);
  }

  function onAttach(files: FileList | null) {
    if (!files?.length) return;
    const f = files[0];
    if (!f.type.startsWith("image/")) return;
    const url = URL.createObjectURL(f);
    send("", [{ kind: "image", url, label: f.name }]);
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div className="flex min-h-[min(720px,70dvh)] flex-col gap-4 lg:flex-row">
      {/* Inbox column */}
      <aside className="hidden w-full max-w-[280px] shrink-0 flex-col rounded-xl border border-sand/60 bg-cream lg:flex">
        <div className="border-b border-sand/60 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
            Inbox
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {(
              [
                ["all", "All"],
                ["unread", "Unread"],
                ["active", "Bookings"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSegment(id)}
                className={`rounded-pill px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  segment === id
                    ? "bg-forest text-cream"
                    : "bg-warm text-stone hover:bg-sand/80"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="mt-2 block">
            <span className="sr-only">Search conversations</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search…"
              className="mt-1 w-full rounded-lg border border-sand bg-cream px-3 py-2 text-[13px] text-forest placeholder:text-stone/70 focus:border-gold focus:outline-none"
            />
          </label>
        </div>
        <ul className="flex-1 overflow-y-auto p-2">
          {inboxRows.map((row) => {
            const active =
              row.kind === "customer" && row.jobId === activeInboxKey
                ? true
                : row.id === activeInboxKey;
            return (
              <li key={row.id} className="mb-1">
                <Link
                  href={inboxThreadHref(row)}
                  className={`block rounded-lg px-2 py-2 text-left transition-colors ${
                    active ? "bg-mint/50 ring-1 ring-forest/15" : "hover:bg-warm/70"
                  }`}
                >
                  <p className="truncate text-[12.5px] font-semibold text-forest">
                    {row.participants.find((p) => p.id !== userId)?.name ??
                      "Chat"}
                  </p>
                  <p className="truncate text-[11px] text-stone">
                    {row.lastMessagePreview}
                  </p>
                  {row.unreadCount > 0 ? (
                    <span className="mt-1 inline-flex rounded-pill bg-gold/25 px-1.5 py-0.5 text-[10px] font-bold text-[#7a6221]">
                      {row.unreadCount} new
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Chat column */}
      <div className="flex min-w-0 flex-1 flex-col rounded-xl border border-sand/60 bg-cream">
        <header className="flex flex-wrap items-center gap-2 border-b border-sand/60 px-4 py-3">
          <Button asChild variant="outline" size="icon" className="lg:hidden">
            <Link href="/messages" aria-label="Back to inbox">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-forest">{displayName}</p>
            {job ? (
              <p className="truncate text-[11px] text-stone">
                {job.title} · <Badge tone="sand">{statusLabel(job.status)}</Badge>
              </p>
            ) : (
              <p className="text-[11px] text-stone">Team thread</p>
            )}
          </div>
          {phoneMasked ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCallOpen(true)}
              aria-label="Call with masked number"
            >
              <PhoneCall className="h-4 w-4" />
              Call
            </Button>
          ) : null}
          <Button
            variant="subtle"
            size="sm"
            onClick={() => setQuickOpen(true)}
            aria-label="Quick replies"
          >
            <Sparkles className="h-4 w-4" />
            Quick
          </Button>
        </header>

        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <p className="mx-auto max-w-md rounded-lg border border-sand bg-warm/50 px-3 py-2 text-center text-[11.5px] leading-relaxed text-stone">
              <strong className="text-forest">Privacy:</strong> Your personal
              phone number is never shown to the customer. Calls route through
              Servygo (FR-7.10).
            </p>
            {msgs.map((m) => (
              <MessageBubble key={m.id} m={m} selfId={userId} />
            ))}
            <div ref={bottomRef} />
          </div>

          <form
            className="border-t border-sand/60 bg-warm/30 p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
          >
            <div className="flex items-end gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => onAttach(e.target.files)}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="shrink-0"
                aria-label="Attach photo"
                onClick={() => fileRef.current?.click()}
              >
                <ImagePlus className="h-4 w-4" />
              </Button>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={2}
                placeholder="Message…"
                className="min-h-[44px] flex-1 resize-none rounded-lg border border-sand bg-cream px-3 py-2 text-[13.5px] text-forest placeholder:text-stone/70 focus:border-gold focus:outline-none"
                aria-label="Message text"
              />
              <Button type="submit" variant="primary" size="icon" aria-label="Send">
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <p className="mt-1.5 text-[10.5px] text-stone">
              Photos are mock-only (object URLs) until real upload ships in Phase
              C (FR-9.7).
            </p>
          </form>
        </div>
      </div>

      {/* Job rail */}
      {job ? (
        <aside className="hidden w-full max-w-[300px] shrink-0 lg:block">
          <Card className="sticky top-28 p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
              Booking context
            </p>
            <h2 className="mt-2 font-serif text-lg text-forest">{job.title}</h2>
            <p className="mt-2 flex items-start gap-1.5 text-[12px] text-stone">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {job.location.label}, {job.location.city}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="forest">{statusLabel(job.status)}</Badge>
            </div>
            <div className="mt-4 grid gap-2">
              <Button asChild variant="primary" size="sm" full>
                <Link href={`/jobs/${job.id}/track`}>Open cockpit</Link>
              </Button>
              <Button asChild variant="outline" size="sm" full>
                <Link href={`/jobs/${job.id}`}>Job details</Link>
              </Button>
            </div>
          </Card>
        </aside>
      ) : (
        <aside className="hidden w-full max-w-[300px] shrink-0 lg:block">
          <Card className="sticky top-28 p-5 text-[12.5px] text-stone">
            <p className="flex items-center gap-2 font-semibold text-forest">
              <MoreHorizontal className="h-4 w-4" />
              Crew chat
            </p>
            <p className="mt-2 leading-relaxed">
              Internal threads aren&apos;t tied to a single booking. Job context
              appears only on customer booking chats.
            </p>
          </Card>
        </aside>
      )}

      {phoneMasked ? (
        <MaskedCallModal
          open={callOpen}
          onClose={() => setCallOpen(false)}
          phoneMasked={phoneMasked}
          contextLabel={job?.title ?? displayName}
        />
      ) : null}

      <QuickRepliesDrawer
        open={quickOpen}
        onClose={() => setQuickOpen(false)}
        onPick={(text) => send(text)}
      />
    </div>
  );
}

function MessageBubble({
  m,
  selfId,
}: {
  m: ChatMessage;
  selfId: string;
}) {
  if (m.systemLabel) {
    return (
      <div className="flex justify-center py-1">
        <p className="max-w-[90%] rounded-pill border border-sand bg-warm/70 px-3 py-1.5 text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-mid">
          {m.systemLabel}
        </p>
      </div>
    );
  }

  const mine = m.senderId === selfId;
  const time = formatTime(m.sentAt);

  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-snug ${
          mine ? "bg-forest text-cream" : "border border-sand bg-warm text-forest"
        }`}
      >
        {m.body.trim() ? <p>{m.body}</p> : null}
        {m.attachments?.length ? (
          <ul className="mt-2 flex flex-wrap gap-2">
            {m.attachments.map((a, i) =>
              a.kind === "image" ? (
                <li key={i} className="relative h-28 w-36 overflow-hidden rounded-lg">
                  <Image
                    src={a.url}
                    alt={a.label ?? "Attachment"}
                    fill
                    className="object-cover"
                    unoptimized={a.url.startsWith("blob:")}
                  />
                </li>
              ) : (
                <li key={i} className="text-[11px] underline">
                  {a.label}
                </li>
              )
            )}
          </ul>
        ) : null}
        <p
          className={`mt-1 text-[10px] tracking-wide ${
            mine ? "text-cream/70" : "text-stone"
          }`}
        >
          {time}
        </p>
      </div>
    </div>
  );
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}
