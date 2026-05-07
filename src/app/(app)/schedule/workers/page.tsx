"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, UserPlus2 } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { TeamHeatmap } from "@/components/schedule/team-heatmap";
import {
  getTeamAvailability,
  totalWeeklyHours,
} from "@/lib/mock/availability";

/**
 * 4.4 — Org-only workforce heatmap.
 *
 * Matrix of each worker × weekdays. Intensity encodes minutes of
 * availability per day. Per-row "Edit" jumps into the assign flow (4.5).
 */
export default function TeamSchedulePage() {
  const router = useRouter();
  const { persona } = useAuth();
  const [rows, setRows] = React.useState<ReturnType<typeof getTeamAvailability>>([]);

  React.useEffect(() => {
    if (persona && !can(persona, "availability.manageTeam")) {
      router.replace("/schedule");
      return;
    }
    // Client-only hydration from the sessionStorage mock store.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRows(getTeamAvailability());
  }, [persona, router]);

  if (!persona) return null;
  if (!can(persona, "availability.manageTeam")) {
    return (
      <Card className="flex flex-col gap-4">
        <EmptyState
          title="Team schedule is for organizations"
          description="Individual pros manage only their own availability. Switch to the company persona (dev-tools) to preview the team heatmap."
        />
        <Link
          href="/schedule"
          className="inline-flex w-fit items-center gap-1 text-[12.5px] text-stone hover:text-forest"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to weekly
        </Link>
      </Card>
    );
  }

  const totalActive = rows.filter((r) => r.status === "active").length;
  const totalHours = rows.reduce(
    (sum, r) => sum + totalWeeklyHours(r.record),
    0
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Summary strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Workers" value={String(rows.length)} />
        <StatCard label="Active" value={String(totalActive)} />
        <StatCard
          label="Hours / wk"
          value={`${Math.round(totalHours)}`}
          hint="across team"
        />
        <StatCard
          label="Avg / worker"
          value={
            rows.length > 0
              ? `${Math.round(totalHours / rows.length)}h`
              : "—"
          }
        />
      </section>

      <Card className="flex flex-col gap-4 p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand/70 px-5 py-4">
          <div>
            <h2 className="font-serif text-xl text-forest">Workforce heatmap</h2>
            <p className="mt-0.5 text-[12.5px] text-stone">
              Intensity = hours available that weekday. Click a row to adjust.
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/team">
              <UserPlus2 className="h-3.5 w-3.5" /> Manage team
            </Link>
          </Button>
        </div>
        {rows.length === 0 ? (
          <div className="px-5 pb-6">
            <EmptyState
              title="No workers yet"
              description="Invite your first worker from the Team page. Once they accept, their availability will appear here."
            />
          </div>
        ) : (
          <div className="px-5 pb-5">
            <TeamHeatmap rows={rows} />
          </div>
        )}
      </Card>

      {/* Status roll-up */}
      <Card className="flex flex-col gap-4">
        <h3 className="font-serif text-lg text-forest">By status</h3>
        <div className="flex flex-wrap gap-2">
          {(["active", "invited", "paused", "removed"] as const).map((s) => {
            const count = rows.filter((r) => r.status === s).length;
            return (
              <Badge
                key={s}
                tone={
                  s === "active"
                    ? "forest"
                    : s === "invited"
                    ? "gold"
                    : s === "paused"
                    ? "warning"
                    : "sand"
                }
              >
                {s}: {count}
              </Badge>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <Card className="flex flex-col gap-1.5 p-4">
      <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-stone">
        {label}
      </span>
      <span className="font-serif text-[22px] leading-none text-forest">
        {value}
      </span>
      {hint && <span className="text-[11.5px] text-stone">{hint}</span>}
    </Card>
  );
}
