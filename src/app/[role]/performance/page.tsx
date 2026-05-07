import { PerformanceHub } from "@/components/engagement/performance-hub";
import { MockStateBanner } from "@/components/mock/mock-state-banner";
import { AsyncSectionState } from "@/components/states/async-section-state";
import { getPerformanceSnapshot } from "@/lib/api/mock/engagement-service";
import { getMockControlsFromSearchParams } from "@/lib/mock-controls";
import type { PortalRole } from "@/types/portal";

type PerformancePageProps = {
  params: Promise<{ role: PortalRole }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function PerformancePage({
  params,
  searchParams,
}: PerformancePageProps) {
  const { role } = await params;
  const controls = getMockControlsFromSearchParams(await searchParams);
  let snapshot: Awaited<ReturnType<typeof getPerformanceSnapshot>> | null = null;
  let loadError: string | null = null;

  try {
    snapshot = await getPerformanceSnapshot(role, controls);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Unknown performance error.";
  }

  if (!snapshot) {
    return (
      <div className="space-y-6">
        <MockStateBanner controls={controls} />
        <AsyncSectionState
          title="Performance failed to load"
          description={loadError ?? "Unknown performance error."}
          tone="blocked"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <MockStateBanner controls={controls} />
      <PerformanceHub snapshot={snapshot} />
    </div>
  );
}
