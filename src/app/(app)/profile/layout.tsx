import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Badge } from "@/components/ui/badge";
import { ProfileSubnav } from "@/components/profile/profile-subnav";

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow tone="gold">Profile</Eyebrow>
          <SerifHeading
            as="h1"
            className="text-[clamp(1.75rem,3vw,2.5rem)]"
          >
            Your public <em className="text-gold italic">presence</em>
          </SerifHeading>
          <p className="max-w-prose text-[14px] leading-[1.65] text-stone">
            What customers and your organization see — identity, credentials
            summary, coverage, and performance at a glance.
          </p>
        </div>
        <Badge tone="sand">Mock profile</Badge>
      </header>

      <ProfileSubnav />

      {children}
    </div>
  );
}
