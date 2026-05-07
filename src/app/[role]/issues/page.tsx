import { IssuesCenter } from "@/components/compliance/issues-center";
import { MockStateBanner } from "@/components/mock/mock-state-banner";
import { AsyncSectionState } from "@/components/states/async-section-state";
import { getIssuesSnapshot } from "@/lib/api/mock/compliance-service";
import { getMockControlsFromSearchParams } from "@/lib/mock-controls";
import type { PortalRole } from "@/types/portal";

type IssuesPageProps = {
  params: Promise<{ role: PortalRole }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function IssuesPage({ params, searchParams }: IssuesPageProps) {
  const { role } = await params;
  const controls = getMockControlsFromSearchParams(await searchParams);
  let snapshot: Awaited<ReturnType<typeof getIssuesSnapshot>> | null = null;
  let loadError: string | null = null;

  try {
    snapshot = await getIssuesSnapshot(role, controls);
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown issues error.";
  }

  if (!snapshot) {
    return (
      <div className="space-y-6">
        <MockStateBanner controls={controls} />
        <AsyncSectionState
          title="Issues failed to load"
          description={loadError ?? "Unknown issues error."}
          tone="blocked"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <MockStateBanner controls={controls} />
      <IssuesCenter snapshot={snapshot} />
    </div>
  );
}
