"use client";

import { useAuth } from "@/lib/auth/auth-provider";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Badge } from "@/components/ui/badge";
import { ScheduleTabs } from "@/components/schedule/schedule-tabs";

/**
 * Shared shell for every `/schedule/*` page. Renders the page title and
 * a tab bar (Weekly · Calendar · Blackouts · Team [org] · History) so
 * navigating between the six sub-pages feels like one product surface.
 */
export default function ScheduleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { persona } = useAuth();
  if (!persona) return null;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow tone="gold">Schedule</Eyebrow>
          <SerifHeading as="h1" className="text-[clamp(1.75rem,3vw,2.5rem)]">
            Your <em className="text-gold italic">schedule</em>
          </SerifHeading>
          <p className="max-w-prose text-[14px] leading-[1.65] text-stone">
            Publish the hours you&apos;re open to offers, mark blackouts,
            preview the month ahead, and — if you run a team — shape
            everyone&apos;s weekly shape from one place.
          </p>
        </div>
        <Badge tone="sand">Mock data</Badge>
      </header>

      <ScheduleTabs persona={persona} />

      {children}
    </div>
  );
}
