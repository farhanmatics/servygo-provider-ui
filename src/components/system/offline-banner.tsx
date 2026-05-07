"use client";

import * as React from "react";
import Link from "next/link";
import { CloudOff, RotateCcw, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/**
 * Listens for browser online / offline events and renders a non-intrusive
 * banner when connectivity drops. Stays out of the way until needed.
 */
export function OfflineBanner() {
  // `useSyncExternalStore` is the recommended React 19 way to read a live,
  // client-only browser value (navigator.onLine) without triggering the
  // `react-hooks/set-state-in-effect` lint warning.
  const online = React.useSyncExternalStore(
    subscribeConnectivity,
    () => (typeof navigator === "undefined" ? true : navigator.onLine),
    () => true
  );

  if (online) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-on-dark
      style={{ marginBottom: "max(env(safe-area-inset-bottom), 0px)" }}
      className={cn(
        "fixed inset-x-0 bottom-3 z-50 mx-auto flex w-[calc(100%-1.5rem)] max-w-md items-start gap-3",
        "rounded-xl border border-sand bg-forest/95 p-3 text-cream shadow-[0_18px_40px_rgba(12,21,9,0.18)] backdrop-blur",
        "motion-safe:animate-[fadeInUp_0.35s_ease-out_both]"
      )}
    >
      <span
        aria-hidden
        className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-warning/30 text-warning"
      >
        <WifiOff className="h-4 w-4" />
      </span>
      <div className="flex-1 text-[13px] leading-[1.45]">
        <p className="font-semibold text-cream">You&apos;re offline</p>
        <p className="text-cream/75">
          We&apos;ll keep your draft safe and resync as soon as you&apos;re
          back online.
        </p>
        <div className="mt-2 flex flex-wrap gap-2 text-[12px] font-semibold">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined") window.location.reload();
            }}
            className="inline-flex items-center gap-1 rounded-pill bg-cream/10 px-2.5 py-1 text-cream hover:bg-cream/20"
          >
            <RotateCcw className="h-3 w-3" /> Retry
          </button>
          <Link
            href="/offline"
            className="inline-flex items-center gap-1 rounded-pill border border-cream/30 px-2.5 py-1 text-cream/90 hover:border-cream/60"
          >
            <CloudOff className="h-3 w-3" /> What&apos;s available offline
          </Link>
        </div>
      </div>
    </div>
  );
}

function subscribeConnectivity(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}
