"use client";

import * as React from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import type { ProviderPersona } from "@/lib/auth/types";
import {
  inboxForPersona,
  inboxThreadHref,
  type InboxSegment,
} from "@/lib/mock/messages";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Props = {
  persona: ProviderPersona;
  userId: string;
};

/**
 * Full-width inbox (mobile + `/messages` index). Booking threads disappear
 * automatically once the job is no longer messageable — they won&apos;t
 * appear here or in deep links (closed state on thread route).
 */
export function MessagesInboxPanel({ persona, userId }: Props) {
  const [segment, setSegment] = React.useState<InboxSegment>("all");
  const [search, setSearch] = React.useState("");
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  const rows = inboxForPersona(persona, userId, segment, search);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-1">
        {(
          [
            ["all", "All"],
            ["unread", "Unread"],
            ["active", "Active bookings"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSegment(id)}
            className={`rounded-pill px-3 py-1.5 text-[12px] font-semibold transition-colors ${
              segment === id
                ? "bg-forest text-cream"
                : "bg-warm text-stone hover:bg-sand/80"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <label>
        <span className="sr-only">Search conversations</span>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or job…"
          className="w-full rounded-xl border border-sand bg-cream px-4 py-3 text-[14px] text-forest placeholder:text-stone/70 focus:border-gold focus:outline-none"
        />
      </label>

      {rows.length === 0 ? (
        <Card className="p-8 text-center text-stone">
          <MessageSquare className="mx-auto h-8 w-8 text-mid" />
          <p className="mt-3 font-semibold text-forest">No conversations</p>
          <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed">
            {segment === "active"
              ? "Active booking chats appear when you have a scheduled or in-flight job. Completed jobs close customer messaging."
              : "Nothing matches your filters yet."}
          </p>
        </Card>
      ) : (
        <ul className="flex flex-col gap-2">
          {rows.map((row) => {
            const peer =
              row.participants.find((p) => p.id !== userId)?.name ?? "Chat";
            const isTeam = row.kind === "team";
            return (
              <li key={row.id}>
                <Link
                  href={inboxThreadHref(row)}
                  className="block rounded-xl border border-sand/60 bg-cream p-4 transition-colors hover:border-gold"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-forest">{peer}</p>
                    <div className="flex items-center gap-2">
                      {row.unreadCount > 0 ? (
                        <Badge tone="gold">{row.unreadCount}</Badge>
                      ) : null}
                      {isTeam ? (
                        <Badge tone="sand">Team</Badge>
                      ) : (
                        <Badge tone="forest">Booking</Badge>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[13px] text-stone">
                    {row.lastMessagePreview}
                  </p>
                  <p className="mt-2 text-[11px] text-mid">
                    {formatTime(row.lastMessageAt)}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}
