import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Badge } from "@/components/ui/badge";
import { PerformanceSubnav } from "@/components/performance/performance-subnav";

export default function PerformanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow tone="gold">Performance</Eyebrow>
          <SerifHeading as="h1" className="text-[clamp(1.75rem,3vw,2.5rem)]">
            Ratings &amp; <em className="text-gold italic">reliability</em>
          </SerifHeading>
          <p className="max-w-prose text-[14px] leading-[1.65] text-stone">
            Customer reviews, operational KPIs, and Trust &amp; Safety
            visibility — everything that feeds your Servygo tier and org
            reporting.
          </p>
        </div>
        <Badge tone="sand">Mock data</Badge>
      </header>

      <PerformanceSubnav />

      {children}
    </div>
  );
}
