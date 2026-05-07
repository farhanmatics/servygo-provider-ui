/**
 * Job-scoped customer messaging (FR-9.6 – FR-9.8).
 *
 * Customer threads are tied to `jobId`. They only appear in the inbox while
 * the booking is **active** — once a job is `completed`, `cancelled`, or
 * `disputed`, the thread is hidden and `/messages/[bookingId]` shows a
 * closed state (no history in the mock).
 *
 * Team threads (`kind: "team"`) are org-internal and ignore booking status.
 */

import type { ProviderPersona } from "@/lib/auth/types";
import { can } from "@/lib/auth/capabilities";
import type { ChatMessage, Job, JobStatus, MessageThread } from "./types";
import { uid } from "./delay";
import { SEED_MESSAGES, SEED_THREADS } from "./seeds";
import { findJobById, jobsForPersona } from "./jobs";

const KEY_OVERLAY = "servygo.provider.messages.overlay";

type MessagesOverlay = {
  messageUpserts: ChatMessage[];
  /** Partial thread fields merged onto seed + synthetic rows (e.g. unread). */
  threadPatches: Record<string, Partial<MessageThread> & { id: string }>;
};

function readOverlay(): MessagesOverlay {
  if (typeof window === "undefined") {
    return { messageUpserts: [], threadPatches: {} };
  }
  try {
    const raw = window.sessionStorage.getItem(KEY_OVERLAY);
    return raw
      ? (JSON.parse(raw) as MessagesOverlay)
      : { messageUpserts: [], threadPatches: {} };
  } catch {
    return { messageUpserts: [], threadPatches: {} };
  }
}

function writeOverlay(next: MessagesOverlay) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY_OVERLAY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

/** Bookings that still support in-app customer messaging. */
const TERMINAL: JobStatus[] = ["completed", "cancelled", "disputed"];

export function isBookingMessageable(status: JobStatus): boolean {
  return !TERMINAL.includes(status);
}

export function bookingMessagingClosedReason(
  status: JobStatus
): string | null {
  if (status === "completed") {
    return "This booking is complete. Customer messaging is closed — use support if you still need to reach them.";
  }
  if (status === "cancelled") {
    return "This booking was cancelled. Messaging is no longer available.";
  }
  if (status === "disputed") {
    return "This booking is under dispute. Messaging is paused — contact support.";
  }
  return null;
}

function patchThread(t: MessageThread): MessageThread {
  const overlay = readOverlay();
  const p = overlay.threadPatches[t.id];
  return p ? { ...t, ...p, id: t.id } : t;
}

/** All threads (seed + session patches). No auto-synthesis — add demos in `seeds.ts`. */
export function allThreads(): MessageThread[] {
  return SEED_THREADS.map(patchThread);
}

function syntheticCustomerThread(job: Job): MessageThread {
  const cust = job.customer;
  return {
    id: `thr_job_${job.id}`,
    kind: "customer",
    jobId: job.id,
    participants: [
      { id: cust.id, name: `${cust.firstName} ${cust.lastName}` },
      { id: job.assignedTo ?? "provider", name: "You" },
    ],
    lastMessagePreview: "No messages yet — say hello.",
    lastMessageAt: job.postedAt,
    unreadCount: 0,
  };
}

export function allMessages(): ChatMessage[] {
  const overlay = readOverlay();
  const map = new Map<string, ChatMessage>();
  for (const m of SEED_MESSAGES) map.set(m.id, m);
  for (const m of overlay.messageUpserts) map.set(m.id, m);
  return Array.from(map.values()).sort(
    (a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime()
  );
}

export function messagesForThread(threadId: string): ChatMessage[] {
  return allMessages().filter((m) => m.threadId === threadId);
}

export function findThreadById(id: string): MessageThread | undefined {
  return allThreads().find((t) => t.id === id);
}

/** Resolve thread for a booking id (job id). Creates synthetic id `thr_job_{jobId}` if needed. */
export function findThreadForBooking(jobId: string): MessageThread | undefined {
  const threads = allThreads();
  return (
    threads.find((t) => t.kind === "customer" && t.jobId === jobId) ??
    threads.find((t) => t.id === `thr_job_${jobId}`)
  );
}

function userCanSeeJob(
  persona: ProviderPersona,
  userId: string,
  job: Job
): boolean {
  const visible = new Set(jobsForPersona(persona, userId).map((j) => j.id));
  return visible.has(job.id);
}

/** Customer threads visible to this user (only when booking is still messageable). */
export function customerThreadsForInbox(
  persona: ProviderPersona,
  userId: string
): MessageThread[] {
  return allThreads().filter((t) => {
    if (t.kind !== "customer" || !t.jobId) return false;
    const job = findJobById(t.jobId);
    if (!job) return false;
    if (!isBookingMessageable(job.status)) return false;
    return userCanSeeJob(persona, userId, job);
  });
}

export function teamThreadsForInbox(
  persona: ProviderPersona
): MessageThread[] {
  if (!can(persona, "messages.team")) return [];
  return allThreads().filter((t) => t.kind === "team");
}

export type InboxSegment = "all" | "unread" | "active";

export function inboxForPersona(
  persona: ProviderPersona,
  userId: string,
  segment: InboxSegment,
  search: string
): MessageThread[] {
  const customer = customerThreadsForInbox(persona, userId);
  const team = teamThreadsForInbox(persona);
  let rows: MessageThread[] =
    segment === "active" ? customer : [...customer, ...team];

  if (segment === "unread") {
    rows = [...customer, ...team].filter((t) => t.unreadCount > 0);
  }

  const q = search.trim().toLowerCase();
  if (q) {
    rows = rows.filter((t) => {
      const hay = [
        t.lastMessagePreview,
        ...t.participants.map((p) => p.name),
        t.jobId ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (hay.includes(q)) return true;
      if (t.jobId) {
        const job = findJobById(t.jobId);
        if (job && job.title.toLowerCase().includes(q)) return true;
      }
      return false;
    });
  }

  rows.sort(
    (a, b) =>
      new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
  );
  return rows;
}

export function unreadMessageTotalForPersona(
  persona: ProviderPersona,
  userId: string
): number {
  const rows = inboxForPersona(persona, userId, "all", "");
  return rows.reduce((sum, t) => sum + t.unreadCount, 0);
}

export function markThreadRead(threadId: string): void {
  const overlay = readOverlay();
  const prev = overlay.threadPatches[threadId] ?? { id: threadId };
  overlay.threadPatches[threadId] = { ...prev, id: threadId, unreadCount: 0 };
  writeOverlay(overlay);
}

export function sendChatMessage(input: {
  threadId: string;
  senderId: string;
  body: string;
  attachments?: ChatMessage["attachments"];
}): ChatMessage {
  const text = input.body.trim();
  const img = input.attachments?.find((a) => a.kind === "image");
  const preview =
    text.length > 0
      ? text.slice(0, 80) + (text.length > 80 ? "…" : "")
      : img
        ? `Photo: ${img.label ?? "attachment"}`
        : "";

  const overlay = readOverlay();
  const msg: ChatMessage = {
    id: uid("msg"),
    threadId: input.threadId,
    senderId: input.senderId,
    body: text,
    sentAt: new Date().toISOString(),
    readBy: [input.senderId],
    attachments: input.attachments,
  };
  overlay.messageUpserts = [...overlay.messageUpserts, msg];
  const prev = overlay.threadPatches[input.threadId] ?? { id: input.threadId };
  overlay.threadPatches[input.threadId] = {
    ...prev,
    id: input.threadId,
    lastMessagePreview: preview || "Message",
    lastMessageAt: msg.sentAt,
  };
  writeOverlay(overlay);
  return msg;
}

/** Booking page guard: job exists, user can see it, and messaging still open. */
export function canOpenBookingMessenger(
  persona: ProviderPersona,
  userId: string,
  jobId: string
): { ok: true; job: Job; thread: MessageThread } | { ok: false; reason: string } {
  const job = findJobById(jobId);
  if (!job) return { ok: false, reason: "not-found" };
  if (!userCanSeeJob(persona, userId, job)) {
    return { ok: false, reason: "forbidden" };
  }
  if (!isBookingMessageable(job.status)) {
    return { ok: false, reason: "closed" };
  }
  let thread = findThreadForBooking(jobId);
  if (!thread) {
    thread = patchThread(syntheticCustomerThread(job));
  }
  return { ok: true, job, thread };
}

export function inboxThreadHref(t: MessageThread): string {
  if (t.kind === "customer" && t.jobId) return `/messages/${t.jobId}`;
  return `/messages/thread/${t.id}`;
}

function participantIds(t: MessageThread): string[] {
  return t.participants.map((p) => p.id);
}

/** Internal team / support threads (not booking-scoped). */
export function canOpenTeamMessenger(
  persona: ProviderPersona,
  userId: string,
  threadId: string
):
  | { ok: true; thread: MessageThread }
  | { ok: false; reason: string } {
  const thread = findThreadById(threadId);
  if (!thread) return { ok: false, reason: "not-found" };
  if (thread.kind !== "team" && thread.kind !== "support") {
    return { ok: false, reason: "forbidden" };
  }
  if (thread.kind === "team" && !can(persona, "messages.team")) {
    return { ok: false, reason: "forbidden" };
  }
  if (!participantIds(thread).includes(userId)) {
    return { ok: false, reason: "forbidden" };
  }
  return { ok: true, thread };
}
