"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  Copy,
  LifeBuoy,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Logo } from "@/components/brand/logo";
import { toast } from "@/components/ui/toast";

type Props = {
  error?: Error & { digest?: string };
  reset?: () => void;
  eyebrow?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  showReset?: boolean;
};

/**
 * Branded error surface used by the root error boundary, app-shell error
 * boundary, and `/forbidden`. Keeps the calm, cream-and-mint visual language
 * even when something has gone wrong.
 */
export function BrandedError({
  error,
  reset,
  eyebrow = "500 · something snapped",
  title,
  description = "We've logged the issue and our team will take a look. In the meantime, try the actions below — most blips clear on a quick refresh.",
  showReset = true,
}: Props) {
  const [open, setOpen] = React.useState(false);

  const copyDigest = async () => {
    if (!error?.digest) return;
    try {
      await navigator.clipboard.writeText(error.digest);
      toast({
        tone: "success",
        title: "Copied",
        description: "Reference ID copied to clipboard.",
      });
    } catch {
      toast({
        tone: "danger",
        title: "Copy failed",
        description: "Long-press or right-click the ID instead.",
      });
    }
  };

  return (
    <div className="grid min-h-dvh place-items-center bg-cream px-6 py-10">
      <div className="w-full max-w-xl text-center">
        <div className="mx-auto inline-flex items-center justify-center">
          <Logo />
        </div>

        <span className="mx-auto mt-8 grid h-16 w-16 place-items-center rounded-full bg-warning/25 text-[#7a5a00]">
          <ShieldAlert className="h-7 w-7" />
        </span>

        <Eyebrow tone="mid" className="mt-5">
          {eyebrow}
        </Eyebrow>
        <SerifHeading as="h1" className="mt-2">
          {title ?? (
            <>
              Something <em>didn&apos;t load</em>.
            </>
          )}
        </SerifHeading>

        <p className="mx-auto mt-3 max-w-md text-[14.5px] leading-[1.65] text-stone">
          {description}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {showReset && reset && (
            <Button onClick={reset} type="button">
              <RotateCcw className="h-4 w-4" /> Try again
            </Button>
          )}
          <Button
            asChild
            variant={showReset && reset ? "outline" : "primary"}
          >
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" /> Back to dashboard
            </Link>
          </Button>
          <Button asChild variant="link">
            <Link href="/help/contact">
              <LifeBuoy className="h-4 w-4" /> Contact support
            </Link>
          </Button>
        </div>

        {(error?.digest || error?.message) && (
          <div className="mx-auto mt-10 max-w-md text-left">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-mid hover:text-forest"
            >
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  open ? "rotate-180" : ""
                }`}
              />
              Technical details
            </button>
            {open && (
              <div className="mt-3 space-y-2 rounded-xl border border-sand bg-warm/40 p-4 text-[12.5px] text-stone">
                {error?.digest && (
                  <p className="flex items-center justify-between gap-2">
                    <span>
                      Reference ID:{" "}
                      <span className="font-mono text-forest">
                        {error.digest}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={copyDigest}
                      className="inline-flex items-center gap-1 rounded-pill border border-sand bg-cream px-2 py-0.5 text-[11px] font-semibold text-forest hover:border-mid"
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                  </p>
                )}
                {error?.message && (
                  <p>
                    <span className="font-semibold text-forest">
                      Message:
                    </span>{" "}
                    {error.message}
                  </p>
                )}
                <p className="text-[11.5px]">
                  Quote this reference if you contact support — it helps us
                  trace the issue much faster.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
