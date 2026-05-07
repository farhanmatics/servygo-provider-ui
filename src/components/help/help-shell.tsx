import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Badge } from "@/components/ui/badge";
import { HelpSubnav } from "./help-subnav";

export function HelpShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow tone="gold">Help &amp; company</Eyebrow>
          <SerifHeading
            as="h1"
            className="text-[clamp(1.75rem,3vw,2.5rem)]"
          >
            Answers, <em className="text-gold italic">contact</em>, &amp;
            context
          </SerifHeading>
          <p className="max-w-prose text-[14px] leading-[1.65] text-stone">
            Browse common questions, open a support ticket with attachments,
            or read how Servygo works for providers.
          </p>
        </div>
        <Badge tone="sand">Mock support</Badge>
      </header>

      <HelpSubnav />

      {children}
    </div>
  );
}
