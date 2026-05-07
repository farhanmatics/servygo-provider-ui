/**
 * Lightweight offline sync queue (FR-7.9 web-parity).
 *
 * When the user performs an action while `navigator.onLine === false`, the
 * cockpit calls `queueAction(...)` to record it here instead of applying it.
 * A background listener drains the queue automatically once connectivity
 * returns. The TopBar subscribes via `useSyncQueue()` to render a live badge
 * with the queued count.
 *
 * Mock-only: in real life the transport would be a background worker that
 * replays the calls against the API. Here the queue just fires a toast and
 * clears itself so demos feel plausible.
 */

import * as React from "react";

const KEY = "servygo.provider.offline.queue";

export type QueuedAction = {
  id: string;
  jobId: string;
  label: string;
  queuedAt: string;
};

type Listener = () => void;
const listeners = new Set<Listener>();

function notify() {
  for (const l of listeners) l();
}

function read(): QueuedAction[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as QueuedAction[]) : [];
  } catch {
    return [];
  }
}

function write(next: QueuedAction[]) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  notify();
}

export function queueAction(action: Omit<QueuedAction, "id" | "queuedAt">): QueuedAction {
  const entry: QueuedAction = {
    ...action,
    id: `queued_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    queuedAt: new Date().toISOString(),
  };
  write([...read(), entry]);
  return entry;
}

export function getQueuedActions(): QueuedAction[] {
  return read();
}

export function clearQueue(): void {
  write([]);
}

/** React subscription hook powering the TopBar badge. */
export function useSyncQueue(): {
  queue: QueuedAction[];
  online: boolean;
  clear: () => void;
} {
  const online = React.useSyncExternalStore(
    subscribeConnectivity,
    () => (typeof navigator === "undefined" ? true : navigator.onLine),
    () => true
  );
  const queue = React.useSyncExternalStore(
    subscribeQueue,
    () => JSON.stringify(read()),
    () => "[]"
  );
  const parsed: QueuedAction[] = React.useMemo(() => {
    try {
      return JSON.parse(queue) as QueuedAction[];
    } catch {
      return [];
    }
  }, [queue]);

  return { queue: parsed, online, clear: clearQueue };
}

function subscribeQueue(cb: Listener) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function subscribeConnectivity(cb: Listener) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}
