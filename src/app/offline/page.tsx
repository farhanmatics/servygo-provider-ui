"use client";

import * as React from "react";
import Link from "next/link";
import { RefreshCw, WifiOff } from "lucide-react";
import { UtilityPageShell } from "@/components/system/utility-page-shell";
import { Button } from "@/components/ui/button";

/**
 * Dedicated offline fallback (plan §15.5). Pair with the global
 * `OfflineBanner` and future service-worker caching.
 */
export default function OfflinePage() {
  const [online, setOnline] = React.useState(
    typeof navigator === "undefined" ? true : navigator.onLine
  );

  React.useEffect(() => {
    const on = () => setOnline(navigator.onLine);
    window.addEventListener("online", on);
    window.addEventListener("offline", on);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", on);
    };
  }, []);

  return (
    <UtilityPageShell
      eyebrow="Offline"
      title={
        <span className="inline-flex items-center justify-center gap-2">
          <WifiOff className="h-8 w-8 text-gold" aria-hidden />
          <span>
            You&apos;re <em className="text-gold italic">offline</em>
          </span>
        </span>
      }
      description={
        <p>
          This page is cached for when the network drops. Reconnect to load live
          data; queued actions will resync when you&apos;re back online (demo
          behaviour may vary).
        </p>
      }
    >
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Button
          type="button"
          variant="primary"
          className="!gap-2"
          onClick={() => window.location.reload()}
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
        <Button asChild variant="subtle">
          <Link href="/">Home</Link>
        </Button>
      </div>
      {online ? (
        <p className="text-center text-[13px] text-leaf">
          Connection restored — tap Retry or open the dashboard.
        </p>
      ) : null}
    </UtilityPageShell>
  );
}
