import { notFound } from "next/navigation";

import { JobDetailWorkspace } from "@/components/jobs/job-detail-workspace";
import { MockStateBanner } from "@/components/mock/mock-state-banner";
import { AsyncSectionState } from "@/components/states/async-section-state";
import { getJobById } from "@/lib/api/mock/jobs-service";
import { getMockControlsFromSearchParams } from "@/lib/mock-controls";
import type { PortalRole } from "@/types/portal";

type JobDetailPageProps = {
  params: Promise<{ role: PortalRole; jobId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function JobDetailPage({
  params,
  searchParams,
}: JobDetailPageProps) {
  const { role, jobId } = await params;
  const controls = getMockControlsFromSearchParams(await searchParams);
  let job: Awaited<ReturnType<typeof getJobById>> | null = null;
  let loadError: string | null = null;

  try {
    job = await getJobById(role, jobId, controls);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Unknown job detail error.";
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        <MockStateBanner controls={controls} />
        <AsyncSectionState
          title="Job detail failed to load"
          description={loadError}
          tone="blocked"
        />
      </div>
    );
  }

  if (!job) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <MockStateBanner controls={controls} />
      <JobDetailWorkspace role={role} job={job} />
    </div>
  );
}
