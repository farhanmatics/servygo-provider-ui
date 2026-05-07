"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, RotateCcw, Save } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-state";
import { WeekGrid } from "@/components/schedule/week-grid";
import { ScheduleSummary } from "@/components/schedule/schedule-summary";
import { TemplatePicker } from "@/components/schedule/template-picker";
import {
  AVAILABILITY_TEMPLATES,
  getAvailabilityFor,
  logAvailabilityChange,
  saveAvailability,
} from "@/lib/mock/availability";
import { SEED_TEAM } from "@/lib/mock/seeds";
import type { AvailabilityRecord, AvailabilityWindow } from "@/lib/mock/types";

/**
 * 4.5 — Per-worker override. Company admins pick a template or paint
 * custom slots on the grid, then save. All writes are audited with both
 * `subjectId` (the worker) and `actorId` (the admin).
 */
export default function AssignWorkerPage() {
  const params = useParams<{ workerId: string }>();
  const router = useRouter();
  const { user, persona } = useAuth();

  const [record, setRecord] = React.useState<AvailabilityRecord | null>(null);
  const [initial, setInitial] = React.useState<AvailabilityRecord | null>(null);
  const [dirty, setDirty] = React.useState(false);
  const [chosenTemplate, setChosenTemplate] = React.useState<string | undefined>();

  const workerId = params.workerId;
  const worker = SEED_TEAM.find((m) => m.id === workerId);

  React.useEffect(() => {
    if (persona && !can(persona, "availability.manageTeam")) {
      router.replace("/schedule");
      return;
    }
    if (!workerId) return;
    const loaded = getAvailabilityFor(workerId);
    // Client-only hydration from the sessionStorage mock store.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecord(loaded);
    setInitial(loaded);
    setDirty(false);
  }, [persona, router, workerId]);

  if (!user || !persona) return null;
  if (!can(persona, "availability.manageTeam")) return null;

  if (!worker) {
    return (
      <Card className="flex flex-col gap-4">
        <EmptyState
          title="Worker not found"
          description="This worker may have been removed from your team."
        />
        <Link
          href="/schedule/workers"
          className="inline-flex w-fit items-center gap-1 text-[12.5px] text-stone hover:text-forest"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to team schedule
        </Link>
      </Card>
    );
  }

  if (!record) return null;

  function patch(next: Partial<AvailabilityRecord>) {
    setRecord((prev) => (prev ? { ...prev, ...next } : prev));
    setDirty(true);
  }

  function onPickTemplate(windows: AvailabilityWindow[], templateId: string) {
    patch({ weekly: [...windows] });
    setChosenTemplate(templateId);
  }

  function onSave() {
    if (!record || !worker || !user) return;
    saveAvailability(record);
    logAvailabilityChange({
      subjectId: worker.id,
      subjectName: `${worker.firstName} ${worker.lastName}`,
      actorId: user.id,
      actorName: `${user.firstName} ${user.lastName}`,
      field: chosenTemplate ? "template-applied" : "weekly",
      summary: chosenTemplate
        ? `Applied template: ${
            AVAILABILITY_TEMPLATES.find((t) => t.id === chosenTemplate)?.name ??
            "Custom"
          }`
        : "Adjusted weekly availability",
    });
    setInitial(record);
    setDirty(false);
    toast({
      tone: "success",
      title: "Schedule updated",
      description: `Saved for ${worker.firstName}.`,
    });
  }

  function onReset() {
    if (!initial) return;
    setRecord(initial);
    setChosenTemplate(undefined);
    setDirty(false);
  }

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/schedule/workers"
        className="inline-flex w-fit items-center gap-1 text-[12.5px] text-stone hover:text-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to team schedule
      </Link>

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar name={`${worker.firstName} ${worker.lastName}`} size="lg" />
          <div>
            <p className="font-serif text-xl text-forest">
              {worker.firstName} {worker.lastName}
            </p>
            <p className="mt-0.5 text-[12.5px] text-stone">
              {worker.title ?? "Worker"} · {worker.email}
            </p>
          </div>
        </div>
        <Badge
          tone={
            worker.status === "active"
              ? "forest"
              : worker.status === "invited"
              ? "gold"
              : "sand"
          }
        >
          {worker.status}
        </Badge>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl text-forest">
                  Assign a template
                </h2>
                <p className="mt-0.5 text-[12.5px] text-stone">
                  One click replaces their weekly pattern — they&apos;ll be
                  notified.
                </p>
              </div>
            </div>
            <TemplatePicker
              templates={AVAILABILITY_TEMPLATES}
              value={chosenTemplate}
              onChoose={(tpl) => onPickTemplate(tpl.weekly, tpl.id)}
            />
          </Card>

          <Card className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl text-forest">Fine-tune</h2>
                <p className="mt-0.5 text-[12.5px] text-stone">
                  Paint extra hours or remove slots. Drag across cells.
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
                  <Save className="h-3.5 w-3.5" /> Save
                </Button>
              </div>
            </div>
            <WeekGrid
              value={record.weekly}
              onChange={(next) => {
                patch({ weekly: next });
                setChosenTemplate(undefined);
              }}
            />
          </Card>

          <Card className="flex flex-col gap-4">
            <h2 className="font-serif text-xl text-forest">
              Acceptance preferences
            </h2>
            <Field inline hint="Override whether this worker's assignments auto-accept offers.">
              <Switch
                checked={record.autoAccept}
                onChange={(e) => patch({ autoAccept: e.target.checked })}
                label="Auto-accept qualifying offers"
              />
            </Field>
            <Field
              label={
                <span>
                  Travel radius ·{" "}
                  <strong>{record.travelRadiusKm} km</strong>
                </span>
              }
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

        <aside className="flex flex-col gap-4">
          <ScheduleSummary record={record} />
        </aside>
      </div>
    </div>
  );
}
