import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Badge } from "@/components/ui/badge";

/**
 * Shared chrome for `/messages` and nested thread routes (FR-9.6).
 */
export default function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow tone="gold">Messages</Eyebrow>
          <SerifHeading as="h1" className="text-[clamp(1.75rem,3vw,2.5rem)]">
            Customer &amp; <em className="text-gold italic">crew</em>
          </SerifHeading>
          <p className="max-w-prose text-[14px] leading-[1.65] text-stone">
            Booking chats stay open only while the job is active. Once a
            booking is complete, cancelled, or disputed, messaging closes and
            the thread leaves your inbox.
          </p>
        </div>
        <Badge tone="sand">Mock data</Badge>
      </header>
      {children}
    </div>
  );
}
