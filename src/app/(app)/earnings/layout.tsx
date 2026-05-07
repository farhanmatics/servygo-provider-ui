import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Badge } from "@/components/ui/badge";
import { EarningsSubnav } from "@/components/earnings/earnings-subnav";

export default function EarningsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow tone="gold">Earnings</Eyebrow>
          <SerifHeading as="h1" className="text-[clamp(1.75rem,3vw,2.5rem)]">
            Wallet &amp; <em className="text-gold italic">payouts</em>
          </SerifHeading>
          <p className="max-w-prose text-[14px] leading-[1.65] text-stone">
            Track cleared and pending job earnings, tips, payouts, and bank
            details. Team members see a read-only view — payroll runs through
            your company.
          </p>
        </div>
        <Badge tone="sand">Mock data</Badge>
      </header>

      <EarningsSubnav />

      {children}
    </div>
  );
}
