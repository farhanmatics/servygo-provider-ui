import { EarningsDashboard } from "@/components/finance/earnings-dashboard";
import { MockStateBanner } from "@/components/mock/mock-state-banner";
import { AsyncSectionState } from "@/components/states/async-section-state";
import { getEarningsSnapshot } from "@/lib/api/mock/compliance-service";
import { getMockControlsFromSearchParams } from "@/lib/mock-controls";
import type { PortalRole } from "@/types/portal";

type EarningsPageProps = {
  params: Promise<{ role: PortalRole }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EarningsPage({
  params,
  searchParams,
}: EarningsPageProps) {
  const { role } = await params;
  const controls = getMockControlsFromSearchParams(await searchParams);
  let snapshot: Awaited<ReturnType<typeof getEarningsSnapshot>> | null = null;
  let loadError: string | null = null;

  try {
    snapshot = await getEarningsSnapshot(role, controls);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Unknown earnings error.";
  }

  if (!snapshot) {
    return (
      <div className="space-y-6">
        <MockStateBanner controls={controls} />
        <AsyncSectionState
          title="Earnings failed to load"
          description={loadError ?? "Unknown earnings error."}
          tone="blocked"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <MockStateBanner controls={controls} />
      <EarningsDashboard snapshot={snapshot} />
    </div>
  );
}
