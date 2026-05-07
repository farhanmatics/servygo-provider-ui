"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import {
  applyTemplate,
  getAvailabilityFor,
  getTemplate,
  listTemplates,
  logAvailabilityChange,
  saveAvailability,
  totalWeeklyHours,
  WEEKDAY_LONG,
} from "@/lib/mock/availability";
import { teamMemberById } from "@/lib/mock/team";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";

export default function TeamWorkerScheduleOverridePage() {
  const params = useParams();
  const id = typeof params.workerId === "string" ? params.workerId : "";
  const { user } = useAuth();
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  const member = teamMemberById(id);
  if (!member || !user) notFound();

  const workerId = member.id;
  const workerName = `${member.firstName} ${member.lastName}`;
  const adminId = user.id;
  const adminName = `${user.firstName} ${user.lastName}`;
  const record = getAvailabilityFor(workerId);
  const [radius, setRadius] = React.useState(String(record.travelRadiusKm));
  const [tpl, setTpl] = React.useState(listTemplates()[0]?.id ?? "");

  function persistRadius(km: number) {
    saveAvailability({
      ...getAvailabilityFor(workerId),
      travelRadiusKm: km,
    });
    logAvailabilityChange({
      subjectId: workerId,
      subjectName: workerName,
      actorId: adminId,
      actorName: adminName,
      field: "travel-radius",
      summary: `Travel radius → ${km} km (admin override).`,
    });
    setTick((n) => n + 1);
    toast({
      tone: "success",
      title: "Schedule saved",
      description: "Travel radius updated.",
    });
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <Button asChild variant="outline" className="w-fit">
        <Link href={`/team/${workerId}`}>← Back to profile</Link>
      </Button>

      <Card className="p-6">
        <h2 className="font-serif text-xl text-forest">
          Override availability — {member.firstName} {member.lastName}
        </h2>
        <p className="mt-2 text-sm text-stone">
          FR-2.2 — admins can reshape weekly windows and travel radius. Changes
          persist in the shared availability mock store.
        </p>

        <Field label="Apply template" className="mt-6" htmlFor="tpl">
          <Select
            id="tpl"
            value={tpl}
            onChange={(e) => setTpl(e.target.value)}
          >
            {listTemplates().map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        </Field>
        <Button
          type="button"
          variant="outline"
          className="mt-3"
          onClick={() => {
            applyTemplate(workerId, tpl);
            logAvailabilityChange({
              subjectId: workerId,
              subjectName: workerName,
              actorId: adminId,
              actorName: adminName,
              field: "template-applied",
              summary: `Applied template ${getTemplate(tpl)?.name ?? tpl}`,
            });
            setTick((n) => n + 1);
            toast({ tone: "success", title: "Template applied" });
          }}
        >
          Apply to worker
        </Button>

        <Field label="Travel radius (km)" className="mt-6" htmlFor="rad">
          <Input
            id="rad"
            type="number"
            min={1}
            max={120}
            value={radius}
            onChange={(e) => setRadius(e.target.value)}
          />
        </Field>
        <Button
          type="button"
          variant="primary"
          className="mt-3"
          onClick={() => {
            const km = Math.max(1, parseInt(radius, 10) || 20);
            persistRadius(km);
          }}
        >
          Save radius
        </Button>

        <div className="mt-8 rounded-xl border border-sand bg-warm/30 p-4">
          <p className="text-[11px] font-semibold uppercase text-stone">
            Current summary
          </p>
          <p className="mt-2 font-serif text-2xl text-forest">
            {totalWeeklyHours(getAvailabilityFor(workerId))} h / week
          </p>
          <ul className="mt-3 text-[13px] text-stone">
            {getAvailabilityFor(workerId).weekly.map((w, i) => (
              <li key={`${w.weekday}-${i}`}>
                {WEEKDAY_LONG[w.weekday]} · {w.start}–{w.end}
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
}
