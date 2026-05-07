import { NotificationsCenter } from "@/components/engagement/notifications-center";
import { MockStateBanner } from "@/components/mock/mock-state-banner";
import { AsyncSectionState } from "@/components/states/async-section-state";
import { getNotificationsSnapshot } from "@/lib/api/mock/engagement-service";
import { getMockControlsFromSearchParams } from "@/lib/mock-controls";
import type { PortalRole } from "@/types/portal";

type NotificationsPageProps = {
  params: Promise<{ role: PortalRole }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function NotificationsPage({
  params,
  searchParams,
}: NotificationsPageProps) {
  const { role } = await params;
  const controls = getMockControlsFromSearchParams(await searchParams);
  let snapshot: Awaited<ReturnType<typeof getNotificationsSnapshot>> | null = null;
  let loadError: string | null = null;

  try {
    snapshot = await getNotificationsSnapshot(role, controls);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Unknown notifications error.";
  }

  if (!snapshot) {
    return (
      <div className="space-y-6">
        <MockStateBanner controls={controls} />
        <AsyncSectionState
          title="Notifications failed to load"
          description={loadError ?? "Unknown notifications error."}
          tone="blocked"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <MockStateBanner controls={controls} />
      <NotificationsCenter snapshot={snapshot} />
    </div>
  );
}
