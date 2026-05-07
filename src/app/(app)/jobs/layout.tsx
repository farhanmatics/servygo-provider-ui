"use client";

import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Badge } from "@/components/ui/badge";

/**
 * Shared shell for every `/jobs/*` page. Holds the hero/eyebrow chrome;
 * the tabs live inside `/jobs/page.tsx` so they know which filter is
 * active via `?tab=`. Sub-routes (detail, bid, assign, etc.) render
 * without the tabs and get a simple "back to jobs" affordance instead.
 */
export default function JobsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow tone="gold">Jobs</Eyebrow>
          <SerifHeading as="h1" className="text-[clamp(1.75rem,3vw,2.5rem)]">
            Your <em className="text-gold italic">job board</em>
          </SerifHeading>
          <p className="max-w-prose text-[14px] leading-[1.65] text-stone">
            Everything moving through your queue — from open-market
            opportunities and direct offers through to today&apos;s in-progress
            work and the receipts you&apos;ve already closed out.
          </p>
        </div>
        <Badge tone="sand">Mock data</Badge>
      </header>

      {children}
    </div>
  );
}
