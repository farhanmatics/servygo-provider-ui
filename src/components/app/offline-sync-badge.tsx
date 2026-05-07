"use client";

import * as React from "react";
import { CloudOff, RefreshCcw } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useSyncQueue } from "@/lib/mock/offline-queue";
import { cn } from "@/lib/utils/cn";

/**
 * TopBar pill that reflects `navigator.onLine` and the mock sync queue
 * (FR-7.9 parity). Hidden entirely when the user is online and the queue is
 * empty. Tapping the pill opens a drawer listing every queued action and a
 * "sync now" button that replays the queue (mock: just clears it).
 */
export function OfflineSyncBadge() {
  const { queue, online, clear } = useSyncQueue();
  const [open, setOpen] = React.useState(false);

  const count = queue.length;
  if (online && count === 0) return null;

  function drain() {
    clear();
    toast({
      tone: "success",
      title: "Sync complete",
      description: `${count} queued action${count === 1 ? "" : "s"} synced.`,
    });
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "hidden items-center gap-1.5 rounded-pill border px-2.5 py-1 text-[11.5px] font-semibold transition-colors sm:inline-flex",
          !online
            ? "border-warning/40 bg-warning/20 text-[#7a5a00]"
            : "border-gold/40 bg-gold/15 text-[#7a6221]"
        )}
        aria-label={
          !online
            ? `Offline — ${count} queued action${count === 1 ? "" : "s"}`
            : `${count} action${count === 1 ? "" : "s"} queued for sync`
        }
      >
        <CloudOff className="h-3.5 w-3.5" />
        {!online ? "Offline" : "Queued"}
        <span className="grid h-4 min-w-4 place-items-center rounded-full bg-cream/80 px-1 text-[10px] text-ink">
          {count}
        </span>
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Sync queue"
        description={
          online
            ? "We're back online — replay these pending changes whenever you're ready."
            : "Actions taken while offline are queued locally and replayed automatically when you reconnect."
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={drain}
              disabled={count === 0 || !online}
            >
              <RefreshCcw className="h-4 w-4" />
              Sync now
            </Button>
          </>
        }
      >
        {count === 0 ? (
          <p className="text-sm text-mid">
            No pending actions. Everything is up to date.
          </p>
        ) : (
          <ul className="divide-y divide-sand/60">
            {queue.map((q) => (
              <li
                key={q.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-forest">
                    {q.label}
                  </p>
                  <p className="text-[11.5px] text-stone">Job · {q.jobId}</p>
                </div>
                <span className="text-[11px] text-stone">
                  {formatTime(q.queuedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </>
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
