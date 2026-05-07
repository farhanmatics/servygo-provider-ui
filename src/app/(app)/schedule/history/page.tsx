"use client";

import * as React from "react";
import {
  CalendarMinus,
  CalendarPlus,
  History as HistoryIcon,
  Layers,
  MapPinned,
  Sparkles,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import { Card } from "@/components/ui/card";
import { Segmented } from "@/components/ui/segmented";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusDot } from "@/components/ui/status-dot";
import {
  getAvailabilityHistory,
  type AvailabilityChangeEvent,
  type AvailabilityChangeField,
} from "@/lib/mock/availability";

/**
 * 4.6 — Audit trail. For individuals + workers it's just their own log.
 * For company admins, a Me / Team toggle switches scope.
 */
export default function ScheduleHistoryPage() {
  const { user, persona } = useAuth();
  const [scope, setScope] = React.useState<"me" | "team">("me");
  const [events, setEvents] = React.useState<AvailabilityChangeEvent[]>([]);

  React.useEffect(() => {
    if (!user) return;
    // Client-only hydration from the sessionStorage mock store.
    if (scope === "me") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEvents(getAvailabilityHistory(user.id));
    } else {
      const all = getAvailabilityHistory();
      setEvents(all.filter((e) => e.subjectId !== user.id));
    }
  }, [scope, user]);

  if (!user || !persona) return null;
  const showScopeToggle = can(persona, "availability.manageTeam");

  return (
    <div className="flex flex-col gap-6">
      {showScopeToggle && (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-lg text-forest">What to show</h2>
            <p className="mt-0.5 text-[12.5px] text-stone">
              Your own edits, or changes across your team.
            </p>
          </div>
          <Segmented
            value={scope}
            onChange={(v) => setScope(v)}
            items={[
              { value: "me", label: "My changes" },
              { value: "team", label: "Team" },
            ]}
          />
        </Card>
      )}

      <Card className="flex flex-col gap-0 p-0">
        <header className="flex items-center gap-3 border-b border-sand/70 px-5 py-4">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-warm text-mid">
            <HistoryIcon className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-serif text-xl text-forest">Change log</h2>
            <p className="mt-0.5 text-[12.5px] text-stone">
              {events.length} event{events.length === 1 ? "" : "s"} — newest
              first.
            </p>
          </div>
        </header>

        {events.length === 0 ? (
          <div className="px-5 pb-6 pt-4">
            <EmptyState
              title="No changes yet"
              description="Edits to weekly availability, blackouts, and preferences will appear here with the who/what/when."
            />
          </div>
        ) : (
          <ol className="flex flex-col">
            {events.map((evt, idx) => (
              <li
                key={evt.id}
                className="flex items-start gap-3 border-b border-sand/40 px-5 py-4 last:border-b-0"
              >
                <EventIcon field={evt.field} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-semibold text-forest">
                    {evt.summary}
                  </p>
                  <p className="mt-0.5 text-[12px] text-stone">
                    {evt.subjectId === evt.actorId ? (
                      <>
                        <span className="font-semibold">{evt.actorName}</span>{" "}
                        updated their own schedule
                      </>
                    ) : (
                      <>
                        <span className="font-semibold">{evt.actorName}</span>{" "}
                        updated{" "}
                        <span className="font-semibold">{evt.subjectName}</span>
                      </>
                    )}
                  </p>
                </div>
                <div className="flex flex-none items-center gap-2 text-[12px] text-stone">
                  {idx === 0 && <StatusDot tone="leaf" pulse />}
                  <time dateTime={evt.occurredAt} title={evt.occurredAt}>
                    {relativeTime(evt.occurredAt)}
                  </time>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}

function EventIcon({ field }: { field: AvailabilityChangeField }) {
  const { Icon, tone } = iconFor(field);
  return (
    <span
      className="mt-0.5 grid h-8 w-8 flex-none place-items-center rounded-full"
      style={{ backgroundColor: tone }}
    >
      <Icon className="h-4 w-4 text-forest" />
    </span>
  );
}

function iconFor(
  field: AvailabilityChangeField
): { Icon: LucideIcon; tone: string } {
  switch (field) {
    case "weekly":
      return { Icon: Layers, tone: "rgba(90, 139, 69, 0.2)" };
    case "blackout-added":
      return { Icon: CalendarPlus, tone: "rgba(200, 164, 74, 0.25)" };
    case "blackout-removed":
      return { Icon: CalendarMinus, tone: "rgba(193, 210, 180, 0.4)" };
    case "travel-radius":
      return { Icon: MapPinned, tone: "rgba(90, 139, 69, 0.2)" };
    case "auto-accept":
      return { Icon: Zap, tone: "rgba(200, 164, 74, 0.25)" };
    case "template-applied":
      return { Icon: Sparkles, tone: "rgba(200, 164, 74, 0.25)" };
  }
}

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  const minutes = Math.round(diff / (1000 * 60));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 14) return `${days}d ago`;
  return new Date(iso).toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
