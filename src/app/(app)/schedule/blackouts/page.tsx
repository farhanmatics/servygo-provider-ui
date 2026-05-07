"use client";

import * as React from "react";
import { CalendarPlus } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import { BlackoutList } from "@/components/schedule/blackout-list";
import type { AvailabilityRecord } from "@/lib/mock/types";
import {
  addBlackout,
  formatDateRange,
  getAvailabilityFor,
  logAvailabilityChange,
  removeBlackout,
} from "@/lib/mock/availability";

/**
 * 4.2 — Blackout dates.
 *
 * Add a start/end date + optional reason. Active/upcoming/past are
 * visualized via the shared `BlackoutList`. Also shows the window's total
 * impact on upcoming availability.
 */
export default function BlackoutsPage() {
  const { user } = useAuth();
  const [record, setRecord] = React.useState<AvailabilityRecord | null>(null);
  const [starts, setStarts] = React.useState("");
  const [ends, setEnds] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [err, setErr] = React.useState<string | null>(null);
  // Snapshot "now" once — `Date.now()` is impure at render.
  const [mountNow] = React.useState<number>(() => Date.now());

  React.useEffect(() => {
    if (!user) return;
    // Client-only hydration from the sessionStorage mock store.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecord(getAvailabilityFor(user.id));
  }, [user]);

  if (!user || !record) return null;

  function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!starts || !ends) {
      setErr("Pick both a start and end date.");
      return;
    }
    const sIso = new Date(`${starts}T00:00`).toISOString();
    const eIso = new Date(`${ends}T23:59`).toISOString();
    if (new Date(eIso).getTime() < new Date(sIso).getTime()) {
      setErr("End date must be on or after the start date.");
      return;
    }
    if (!user) return;
    const created = addBlackout(user.id, {
      startsAt: sIso,
      endsAt: eIso,
      reason: reason.trim() || undefined,
    });
    logAvailabilityChange({
      subjectId: user.id,
      subjectName: `${user.firstName} ${user.lastName}`,
      actorId: user.id,
      actorName: `${user.firstName} ${user.lastName}`,
      field: "blackout-added",
      summary: `Added blackout: ${reason.trim() || "No reason provided"} (${formatDateRange(
        created.startsAt,
        created.endsAt
      )})`,
    });
    setRecord(getAvailabilityFor(user.id));
    setStarts("");
    setEnds("");
    setReason("");
    toast({
      tone: "success",
      title: "Blackout saved",
      description: formatDateRange(created.startsAt, created.endsAt),
    });
  }

  function onRemove(id: string) {
    if (!user) return;
    const b = record?.blackouts.find((x) => x.id === id);
    removeBlackout(user.id, id);
    setRecord(getAvailabilityFor(user.id));
    if (b) {
      logAvailabilityChange({
        subjectId: user.id,
        subjectName: `${user.firstName} ${user.lastName}`,
        actorId: user.id,
        actorName: `${user.firstName} ${user.lastName}`,
        field: "blackout-removed",
        summary: `Removed blackout: ${formatDateRange(
          b.startsAt,
          b.endsAt
        )}`,
      });
    }
    toast({ title: "Blackout removed" });
  }

  const upcoming = record.blackouts.filter(
    (b) => new Date(b.endsAt).getTime() >= mountNow
  ).length;
  const totalDays = record.blackouts.reduce((sum, b) => {
    const d =
      (new Date(b.endsAt).getTime() - new Date(b.startsAt).getTime()) /
      (1000 * 60 * 60 * 24);
    return sum + Math.max(1, Math.ceil(d));
  }, 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex flex-col gap-6">
        <Card className="flex flex-col gap-5">
          <div>
            <h2 className="font-serif text-xl text-forest">Your blackouts</h2>
            <p className="mt-0.5 text-[12.5px] text-stone">
              Dates you&apos;re unavailable. Offers that overlap will skip you
              automatically.
            </p>
          </div>
          <BlackoutList blackouts={record.blackouts} onRemove={onRemove} />
        </Card>
      </div>

      <aside className="flex flex-col gap-4">
        <Card className="flex flex-col gap-4">
          <div>
            <h3 className="font-serif text-lg text-forest">Add a blackout</h3>
            <p className="mt-0.5 text-[12.5px] text-stone">
              Single day or multi-day range — either works.
            </p>
          </div>
          <form className="flex flex-col gap-4" onSubmit={onAdd}>
            <Field label="Starts" htmlFor="bl-start" required>
              <Input
                id="bl-start"
                type="date"
                value={starts}
                onChange={(e) => setStarts(e.target.value)}
                invalid={!!err && !starts}
              />
            </Field>
            <Field label="Ends" htmlFor="bl-end" required>
              <Input
                id="bl-end"
                type="date"
                value={ends}
                onChange={(e) => setEnds(e.target.value)}
                invalid={!!err && !ends}
              />
            </Field>
            <Field
              label="Reason"
              htmlFor="bl-reason"
              hint="Optional — shown only to you and (for workers) your company admin."
            >
              <Textarea
                id="bl-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Family trip, doctor's appointment, conference…"
                rows={3}
              />
            </Field>
            {err && (
              <p className="rounded-md border border-danger/40 bg-danger/5 px-3 py-2 text-[12.5px] text-danger">
                {err}
              </p>
            )}
            <Button type="submit" className="w-full">
              <CalendarPlus className="h-4 w-4" /> Add blackout
            </Button>
          </form>
        </Card>

        <Card className="flex flex-col gap-3">
          <h3 className="font-serif text-lg text-forest">At a glance</h3>
          <div className="flex items-center justify-between text-[13px]">
            <span className="text-stone">Upcoming</span>
            <Badge tone={upcoming > 0 ? "gold" : "sand"}>{upcoming}</Badge>
          </div>
          <div className="flex items-center justify-between text-[13px]">
            <span className="text-stone">Total days blocked</span>
            <span className="font-semibold text-forest">{totalDays}</span>
          </div>
        </Card>
      </aside>
    </div>
  );
}
