import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Badge } from "@/components/ui/badge";
import { DocumentsSubnav } from "@/components/documents/documents-subnav";

export default function ComplianceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow tone="gold">Compliance</Eyebrow>
          <SerifHeading as="h1" className="text-2xl sm:text-[clamp(1.5rem,2.5vw,2rem)]">
            Alerts &amp; <em className="text-gold italic">expiry</em>
          </SerifHeading>
          <p className="max-w-prose text-[14px] leading-[1.65] text-stone">
            60 / 30 / 7-day windows before documents lapse. Acknowledge or
            snooze reminders — renewing the file clears the alert (mock).
          </p>
        </div>
        <Badge tone="sand">Mock data</Badge>
      </header>

      <DocumentsSubnav />

      {children}
    </div>
  );
}
