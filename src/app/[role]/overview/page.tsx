import { ActivityFeed } from "@/components/overview/activity-feed";
import { ActionList } from "@/components/overview/action-list";
import { MockStateBanner } from "@/components/mock/mock-state-banner";
import { AsyncSectionState } from "@/components/states/async-section-state";
import { getOverviewSnapshot } from "@/lib/api/mock/overview-service";
import { getMockControlsFromSearchParams } from "@/lib/mock-controls";
import type { PortalRole } from "@/types/portal";

type OverviewPageProps = {
  params: Promise<{ role: PortalRole }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function OverviewPage({
  params,
  searchParams,
}: OverviewPageProps) {
  const { role } = await params;
  const controls = getMockControlsFromSearchParams(await searchParams);
  let snapshot: Awaited<ReturnType<typeof getOverviewSnapshot>> | null = null;
  let loadError: string | null = null;

  try {
    snapshot = await getOverviewSnapshot(role, controls);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Unknown overview error.";
  }

  if (!snapshot) {
    return (
      <div className="space-y-6">
        <MockStateBanner controls={controls} />
        <AsyncSectionState
          title="Overview failed to load"
          description={loadError ?? "Unknown overview error."}
          tone="blocked"
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <MockStateBanner controls={controls} />
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-[28px] bg-[linear-gradient(135deg,var(--forest),var(--olive))] px-6 py-6 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)] lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
            Overview
          </p>
          <h3 className="mt-3 font-[family-name:var(--font-heading)] text-4xl leading-none">
            {snapshot.heading}
          </h3>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[rgba(253,250,242,0.78)]">
            {snapshot.subheading}
          </p>
        </div>
        <AsyncSectionState
          title={snapshot.alerts[0].title}
          description={snapshot.alerts[0].description}
          tone={snapshot.alerts[0].tone}
        />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {snapshot.kpis.map((kpi) => (
          <article
            key={kpi.label}
            className="rounded-[24px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--stone)]">
              {kpi.label}
            </p>
            <p className="mt-3 text-3xl font-semibold text-[var(--forest)]">
              {kpi.value}
            </p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {snapshot.alerts.map((alert) => (
          <AsyncSectionState
            key={alert.title}
            title={alert.title}
            description={alert.description}
            tone={alert.tone}
          />
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <ActionList actions={snapshot.pendingActions} />
        <ActivityFeed items={snapshot.recentActivity} />
      </section>
    </div>
  );
}
