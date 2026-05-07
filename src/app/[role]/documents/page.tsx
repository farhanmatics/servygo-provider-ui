import { DocumentsCenter } from "@/components/compliance/documents-center";
import { MockStateBanner } from "@/components/mock/mock-state-banner";
import { AsyncSectionState } from "@/components/states/async-section-state";
import { getDocumentsSnapshot } from "@/lib/api/mock/compliance-service";
import { getMockControlsFromSearchParams } from "@/lib/mock-controls";
import type { PortalRole } from "@/types/portal";

type DocumentsPageProps = {
  params: Promise<{ role: PortalRole }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function DocumentsPage({
  params,
  searchParams,
}: DocumentsPageProps) {
  const { role } = await params;
  const controls = getMockControlsFromSearchParams(await searchParams);
  let snapshot: Awaited<ReturnType<typeof getDocumentsSnapshot>> | null = null;
  let loadError: string | null = null;

  try {
    snapshot = await getDocumentsSnapshot(role, controls);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Unknown documents error.";
  }

  if (!snapshot) {
    return (
      <div className="space-y-6">
        <MockStateBanner controls={controls} />
        <AsyncSectionState
          title="Documents failed to load"
          description={loadError ?? "Unknown documents error."}
          tone="blocked"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <MockStateBanner controls={controls} />
      <DocumentsCenter snapshot={snapshot} />
    </div>
  );
}
