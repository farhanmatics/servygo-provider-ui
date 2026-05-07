import { JobsBoard } from "@/components/jobs/jobs-board";
import { MockStateBanner } from "@/components/mock/mock-state-banner";
import { AsyncSectionState } from "@/components/states/async-section-state";
import { getJobsSnapshot } from "@/lib/api/mock/jobs-service";
import { getMockControlsFromSearchParams } from "@/lib/mock-controls";
import type { PortalRole } from "@/types/portal";

type JobsPageProps = {
  params: Promise<{ role: PortalRole }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function JobsPage({ params, searchParams }: JobsPageProps) {
  const { role } = await params;
  const controls = getMockControlsFromSearchParams(await searchParams);
  let snapshot: Awaited<ReturnType<typeof getJobsSnapshot>> | null = null;
  let loadError: string | null = null;

  try {
    snapshot = await getJobsSnapshot(role, controls);
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown jobs error.";
  }

  if (!snapshot) {
    return (
      <div className="space-y-6">
        <MockStateBanner controls={controls} />
        <AsyncSectionState
          title="Jobs failed to load"
          description={loadError ?? "Unknown jobs error."}
          tone="blocked"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <MockStateBanner controls={controls} />
      <JobsBoard role={role} snapshot={snapshot} />
    </div>
  );
}
