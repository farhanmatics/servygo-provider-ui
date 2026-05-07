"use client";

import * as React from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { Job } from "@/lib/mock/types";

type Message = {
  id: string;
  body: string;
  sentAt: string;
  mine: boolean;
  system?: boolean;
};

const TEMPLATES = [
  "On my way.",
  "Just arrived — starting work now.",
  "Running about 10 min late, thanks for your patience.",
  "All finished. Please confirm whenever you're ready.",
];

const KEY_PREFIX = "servygo.provider.cockpit-chat.";

/**
 * Lightweight in-cockpit chat rail. Mocks the tail of a conversation with the
 * customer plus quick-reply templates (FR-9.7). Real transport + attachments
 * land with `/messages/[bookingId]` in Phase C; this is the in-job surface.
 */
export function CockpitChatRail({ job }: { job: Job }) {
  const storageKey = `${KEY_PREFIX}${job.id}`;
  // Hydrate from sessionStorage lazily so we never need to setState in an
  // effect purely to read persisted data.
  const [messages, setMessages] = React.useState<Message[]>(() => {
    if (typeof window === "undefined") return initialMessages(job);
    try {
      const raw = window.sessionStorage.getItem(storageKey);
      if (raw) return JSON.parse(raw) as Message[];
    } catch {
      /* ignore */
    }
    return initialMessages(job);
  });
  const [draft, setDraft] = React.useState("");
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(messages));
    } catch {
      /* ignore */
    }
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, storageKey]);

  function send(body: string) {
    const text = body.trim();
    if (!text) return;
    setMessages((m) => [
      ...m,
      {
        id: `msg_${Date.now()}`,
        body: text,
        sentAt: new Date().toISOString(),
        mine: true,
      },
    ]);
    setDraft("");
  }

  return (
    <Card className="flex flex-col overflow-hidden p-0">
      <header className="flex items-center justify-between border-b border-sand/60 px-5 py-3">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-mid">
            Job chat
          </p>
          <p className="text-sm font-semibold text-forest">
            {job.customer.firstName} {job.customer.lastName[0]}.
          </p>
        </div>
        <Button asChild variant="subtle" size="sm">
          <Link href={`/messages/${job.id}`}>Open full</Link>
        </Button>
      </header>

      <div
        ref={scrollRef}
        className="flex max-h-[280px] flex-1 flex-col gap-2 overflow-y-auto px-5 py-4"
      >
        {messages.map((m) =>
          m.system ? (
            <p
              key={m.id}
              className="mx-auto rounded-pill bg-warm px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-stone"
            >
              {m.body}
            </p>
          ) : (
            <div
              key={m.id}
              className={cn(
                "max-w-[82%] rounded-2xl px-3.5 py-2 text-[13px] leading-snug",
                m.mine
                  ? "ml-auto bg-forest text-cream"
                  : "bg-warm text-forest"
              )}
            >
              {m.body}
              <p
                className={cn(
                  "mt-1 text-[10px] tracking-[0.08em]",
                  m.mine ? "text-cream/70" : "text-mid"
                )}
              >
                {formatTime(m.sentAt)}
              </p>
            </div>
          )
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 border-t border-sand/60 px-5 py-3">
        {TEMPLATES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => send(t)}
            className="rounded-pill border border-sand bg-cream px-2.5 py-1 text-[11.5px] text-forest transition-colors hover:border-gold hover:bg-warm/60"
          >
            {t}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
        className="flex items-center gap-2 border-t border-sand/60 bg-warm/40 px-5 py-3"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a message…"
          aria-label="Message customer"
          className="h-10 flex-1 rounded-pill border border-sand bg-cream px-4 text-[13.5px] text-forest placeholder:text-stone/70 focus:border-gold focus:outline-none focus-visible:outline-2 focus-visible:outline-gold"
        />
        <Button type="submit" variant="primary" size="sm" aria-label="Send">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </Card>
  );
}

function initialMessages(job: Job): Message[] {
  return [
    {
      id: "sys_booking",
      body: `Booking confirmed · ${job.title}`,
      sentAt: job.postedAt,
      mine: false,
      system: true,
    },
    {
      id: "msg_customer_1",
      body: "Thanks for picking this up — the front porch code is 4411.",
      sentAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      mine: false,
    },
    {
      id: "msg_me_1",
      body: "Got it — I'll message once I'm parked.",
      sentAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      mine: true,
    },
  ];
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}
