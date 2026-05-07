import { notFound } from "next/navigation";

import { MockStateBanner } from "@/components/mock/mock-state-banner";
import { AsyncSectionState } from "@/components/states/async-section-state";
import { WorkerDetailCard } from "@/components/team/worker-detail-card";
import { getWorkerById } from "@/lib/api/mock/workforce-service";
import { getMockControlsFromSearchParams } from "@/lib/mock-controls";
import type { PortalRole } from "@/types/portal";

type WorkerDetailPageProps = {
  params: Promise<{ role: PortalRole; workerId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function WorkerDetailPage({
  params,
  searchParams,
}: WorkerDetailPageProps) {
  const { role, workerId } = await params;
  const controls = getMockControlsFromSearchParams(await searchParams);
  let worker: Awaited<ReturnType<typeof getWorkerById>> | null = null;
  let loadError: string | null = null;

  try {
    worker = await getWorkerById(role, workerId, controls);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Unknown worker detail error.";
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        <MockStateBanner controls={controls} />
        <AsyncSectionState
          title="Worker detail failed to load"
          description={loadError}
          tone="blocked"
        />
      </div>
    );
  }

  if (!worker) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <MockStateBanner controls={controls} />
      <WorkerDetailCard role={role} worker={worker} />
    </div>
  );
}
