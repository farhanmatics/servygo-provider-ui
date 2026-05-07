import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Badge } from "@/components/ui/badge";
import { SettingsSubnav } from "@/components/settings/settings-subnav";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow tone="gold">Settings</Eyebrow>
          <SerifHeading
            as="h1"
            className="text-[clamp(1.75rem,3vw,2.5rem)]"
          >
            Account <em className="text-gold italic">preferences</em>
          </SerifHeading>
          <p className="max-w-prose text-[14px] leading-[1.65] text-stone">
            Language, security, privacy, notifications, and account lifecycle.
            Changes persist in your browser for this demo.
          </p>
        </div>
        <Badge tone="sand">Local only</Badge>
      </header>

      <SettingsSubnav />

      {children}
    </div>
  );
}
