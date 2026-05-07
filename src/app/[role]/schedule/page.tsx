import { ScheduleBoard } from "@/components/schedule/schedule-board";
import { MockStateBanner } from "@/components/mock/mock-state-banner";
import { AsyncSectionState } from "@/components/states/async-section-state";
import { getScheduleSnapshot } from "@/lib/api/mock/workforce-service";
import { getMockControlsFromSearchParams } from "@/lib/mock-controls";
import type { PortalRole } from "@/types/portal";

type SchedulePageProps = {
  params: Promise<{ role: PortalRole }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SchedulePage({
  params,
  searchParams,
}: SchedulePageProps) {
  const { role } = await params;
  const controls = getMockControlsFromSearchParams(await searchParams);
  let snapshot: Awaited<ReturnType<typeof getScheduleSnapshot>> | null = null;
  let loadError: string | null = null;

  try {
    snapshot = await getScheduleSnapshot(role, controls);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Unknown schedule error.";
  }

  if (!snapshot) {
    return (
      <div className="space-y-6">
        <MockStateBanner controls={controls} />
        <AsyncSectionState
          title="Schedule failed to load"
          description={loadError ?? "Unknown schedule error."}
          tone="blocked"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <MockStateBanner controls={controls} />
      <ScheduleBoard snapshot={snapshot} />
    </div>
  );
}
