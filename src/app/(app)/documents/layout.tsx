import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Badge } from "@/components/ui/badge";
import { DocumentsSubnav } from "@/components/documents/documents-subnav";

export default function DocumentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow tone="gold">Documents</Eyebrow>
          <SerifHeading as="h1" className="text-[clamp(1.75rem,3vw,2.5rem)]">
            Compliance &amp; <em className="text-gold italic">verification</em>
          </SerifHeading>
          <p className="max-w-prose text-[14px] leading-[1.65] text-stone">
            Keep licences, insurance, and ID current. Status chips mirror what
            Trust &amp; Safety sees — renew before expiry to avoid service
            interruptions.
          </p>
        </div>
        <Badge tone="sand">Mock data</Badge>
      </header>

      <DocumentsSubnav />

      {children}
    </div>
  );
}
