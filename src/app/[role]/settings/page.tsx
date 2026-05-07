import { MockStateBanner } from "@/components/mock/mock-state-banner";
import { SettingsHub } from "@/components/settings/settings-hub";
import { getPrivacyAccountSnapshot } from "@/lib/api/mock/auth-service";
import { getMockControlsFromSearchParams } from "@/lib/mock-controls";
import type { PortalRole } from "@/types/portal";

type SettingsPageProps = {
  params: Promise<{ role: PortalRole }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SettingsPage({
  params,
  searchParams,
}: SettingsPageProps) {
  const { role } = await params;
  const controls = getMockControlsFromSearchParams(await searchParams);
  const privacySnapshot = await getPrivacyAccountSnapshot(role);

  return (
    <div className="space-y-6">
      <MockStateBanner controls={controls} />
      <SettingsHub
        role={role}
        controls={controls}
        privacySnapshot={privacySnapshot}
      />
    </div>
  );
}
