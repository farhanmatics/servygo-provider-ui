import { TeamRoster } from "@/components/team/team-roster";
import { MockStateBanner } from "@/components/mock/mock-state-banner";
import { AsyncSectionState } from "@/components/states/async-section-state";
import { getTeamSnapshot } from "@/lib/api/mock/workforce-service";
import { getMockControlsFromSearchParams } from "@/lib/mock-controls";
import type { PortalRole } from "@/types/portal";

type TeamPageProps = {
  params: Promise<{ role: PortalRole }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function TeamPage({ params, searchParams }: TeamPageProps) {
  const { role } = await params;
  const controls = getMockControlsFromSearchParams(await searchParams);
  let snapshot: Awaited<ReturnType<typeof getTeamSnapshot>> | null = null;
  let loadError: string | null = null;

  try {
    snapshot = await getTeamSnapshot(role, controls);
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown team error.";
  }

  if (!snapshot) {
    return (
      <div className="space-y-6">
        <MockStateBanner controls={controls} />
        <AsyncSectionState
          title="Team failed to load"
          description={loadError ?? "Unknown team error."}
          tone="blocked"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <MockStateBanner controls={controls} />
      <TeamRoster role={role} snapshot={snapshot} />
    </div>
  );
}
