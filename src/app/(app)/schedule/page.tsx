"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, RotateCcw, Save } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Field } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import { WeekGrid } from "@/components/schedule/week-grid";
import { ScheduleSummary } from "@/components/schedule/schedule-summary";
import { TemplatePicker } from "@/components/schedule/template-picker";
import { BlackoutList } from "@/components/schedule/blackout-list";
import type { AvailabilityRecord, AvailabilityWindow } from "@/lib/mock/types";
import {
  AVAILABILITY_TEMPLATES,
  formatTime,
  getAvailabilityFor,
  logAvailabilityChange,
  saveAvailability,
  WEEKDAY_LONG,
} from "@/lib/mock/availability";

/**
 * 4.1 — Weekly availability editor.
 *
 * Left column: grid + template picker + auto-accept + travel radius.
 * Right column: readiness summary + upcoming blackouts peek.
 */
export default function ScheduleWeeklyPage() {
  const { user, persona } = useAuth();
  const [record, setRecord] = React.useState<AvailabilityRecord | null>(null);
  const [initial, setInitial] = React.useState<AvailabilityRecord | null>(null);
  const [dirty, setDirty] = React.useState(false);

  React.useEffect(() => {
    if (!user) return;
    const loaded = getAvailabilityFor(user.id);
    // Hydrating client-only state (sessionStorage-backed mock store) —
    // canonical "initialize from external source on mount" pattern.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecord(loaded);
    setInitial(loaded);
    setDirty(false);
  }, [user]);

  if (!user || !persona || !record) return null;

  function patch(next: Partial<AvailabilityRecord>) {
    setRecord((prev) => (prev ? { ...prev, ...next } : prev));
    setDirty(true);
  }

  function applyTemplateLocal(windows: AvailabilityWindow[]) {
    patch({ weekly: [...windows] });
  }

  function onSave() {
    if (!record || !user) return;
    saveAvailability(record);
    logAvailabilityChange({
      subjectId: user.id,
      subjectName: `${user.firstName} ${user.lastName}`,
      actorId: user.id,
      actorName: `${user.firstName} ${user.lastName}`,
      field: "weekly",
      summary: summarizeChange(initial, record),
    });
    setInitial(record);
    setDirty(false);
    toast({
      tone: "success",
      title: "Schedule saved",
      description: "Your availability is live for new offers.",
    });
  }

  function onReset() {
    if (!initial) return;
    setRecord(initial);
    setDirty(false);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      {/* Main column */}
      <div className="flex flex-col gap-6">
        <Card className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl text-forest">Weekly hours</h2>
              <p className="mt-0.5 text-[12.5px] text-stone">
                Click or drag across cells. Each block is 30 minutes.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onReset}
                disabled={!dirty}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={onSave}
                disabled={!dirty}
              >
                <Save className="h-3.5 w-3.5" /> Save changes
              </Button>
            </div>
          </div>
          <WeekGrid
            value={record.weekly}
            onChange={(next) => patch({ weekly: next })}
          />
          <WeeklyReadout weekly={record.weekly} />
        </Card>

        <Card className="flex flex-col gap-4">
          <div>
            <h2 className="font-serif text-xl text-forest">
              Start with a template
            </h2>
            <p className="mt-0.5 text-[12.5px] text-stone">
              Pick a baseline — you can still paint custom slots on the grid
              above.
            </p>
          </div>
          <TemplatePicker
            templates={AVAILABILITY_TEMPLATES}
            onChoose={(tpl) => applyTemplateLocal(tpl.weekly)}
          />
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="font-serif text-xl text-forest">
            Acceptance preferences
          </h2>
          <Field
            inline
            hint="When on, qualifying offers that match your schedule are scheduled automatically — no one-tap accept needed."
          >
            <Switch
              checked={record.autoAccept}
              onChange={(e) => patch({ autoAccept: e.target.checked })}
              label="Auto-accept qualifying offers"
              description="You'll still see every accepted job in your queue."
            />
          </Field>
          <Field
            label={
              <span>
                Travel radius · <strong>{record.travelRadiusKm} km</strong>
              </span>
            }
            hint="Jobs outside this radius won't be offered."
          >
            <input
              type="range"
              min={5}
              max={75}
              step={5}
              value={record.travelRadiusKm}
              onChange={(e) =>
                patch({ travelRadiusKm: Number(e.target.value) })
              }
              className="w-full accent-[color:var(--color-forest)]"
            />
          </Field>
        </Card>
      </div>

      {/* Right rail */}
      <aside className="flex flex-col gap-4">
        <ScheduleSummary record={record} />

        <Card className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-serif text-lg text-forest">Upcoming blackouts</h3>
            <Link
              href="/schedule/blackouts"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-forest hover:underline"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <BlackoutList blackouts={record.blackouts.slice(0, 3)} />
        </Card>

        {dirty ? (
          <div className="flex items-start gap-2 rounded-lg border border-warning/40 bg-[#fff7d9] p-3 text-[12.5px] text-[#7a5a00]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none" />
            <span>
              You&apos;ve got unsaved changes. Hit <strong>Save changes</strong>{" "}
              above to publish them.
            </span>
          </div>
        ) : null}
      </aside>
    </div>
  );
}

/* --------------------------------------------------------------------- */

function WeeklyReadout({ weekly }: { weekly: AvailabilityWindow[] }) {
  const byDay: Record<number, AvailabilityWindow[]> = {
    0: [],
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  };
  for (const w of weekly) byDay[w.weekday].push(w);

  const ordered = [1, 2, 3, 4, 5, 6, 0];
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {ordered.map((d) => {
        const windows = byDay[d].sort((a, b) =>
          a.start.localeCompare(b.start)
        );
        return (
          <div
            key={d}
            className="flex items-start justify-between gap-2 rounded-lg border border-sand/60 bg-warm/30 px-3 py-2 text-[12.5px]"
          >
            <span className="font-semibold text-forest">{WEEKDAY_LONG[d]}</span>
            <span className="text-stone text-right">
              {windows.length === 0
                ? "—"
                : windows
                    .map((w) => `${formatTime(w.start)} – ${formatTime(w.end)}`)
                    .join(", ")}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function summarizeChange(
  previous: AvailabilityRecord | null,
  current: AvailabilityRecord
): string {
  if (!previous) return "Updated weekly availability";
  if (previous.weekly.length !== current.weekly.length) {
    const delta = current.weekly.length - previous.weekly.length;
    return delta > 0
      ? `Added ${delta} availability window(s)`
      : `Removed ${Math.abs(delta)} availability window(s)`;
  }
  if (previous.autoAccept !== current.autoAccept) {
    return `Turned auto-accept ${current.autoAccept ? "ON" : "OFF"}`;
  }
  if (previous.travelRadiusKm !== current.travelRadiusKm) {
    return `Updated travel radius to ${current.travelRadiusKm} km`;
  }
  return "Adjusted weekly availability";
}
