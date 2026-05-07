"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

type Props = {
  /** Target time as an ISO string. */
  target: string;
  /** Fires once the countdown reaches zero. */
  onExpire?: () => void;
  /** Prefix like "Bid closes in" or "SLA due in". */
  label?: React.ReactNode;
  /** Compact mode drops the label & extra padding — for in-line cells. */
  compact?: boolean;
  className?: string;
};

/**
 * Simple live countdown used for bid deadlines, SLA timers, and job ETAs.
 * Re-renders every second. When collapsed to zero it swaps to an "expired"
 * label — consumer decides what to do next via `onExpire`.
 */
export function Countdown({
  target,
  onExpire,
  label = "Time remaining",
  compact,
  className,
}: Props) {
  const [remaining, setRemaining] = React.useState(() =>
    Math.max(0, new Date(target).getTime() - Date.now())
  );
  const firedRef = React.useRef(false);

  React.useEffect(() => {
    const tick = () => {
      const next = Math.max(0, new Date(target).getTime() - Date.now());
      setRemaining(next);
      if (next === 0 && !firedRef.current) {
        firedRef.current = true;
        onExpire?.();
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target, onExpire]);

  const expired = remaining === 0;
  const parts = breakdown(remaining);

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-pill border bg-cream font-medium",
        compact ? "px-2 py-0.5 text-[11.5px]" : "px-3 py-1 text-[12.5px]",
        expired
          ? "border-danger/40 text-danger"
          : "border-sand text-forest",
        className
      )}
      role="timer"
      aria-live="polite"
    >
      {!compact && label && (
        <span className="text-[10.5px] uppercase tracking-[0.14em] text-stone">
          {label}
        </span>
      )}
      {expired ? (
        <span>Expired</span>
      ) : (
        <span className="tabular-nums">
          {parts.days > 0 && `${parts.days}d `}
          {String(parts.hours).padStart(2, "0")}:
          {String(parts.minutes).padStart(2, "0")}:
          {String(parts.seconds).padStart(2, "0")}
        </span>
      )}
    </div>
  );
}

function breakdown(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}
