"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, notFound, useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  markWorkerRemoved,
  teamMemberById,
  workerExitChecklist,
} from "@/lib/mock/team";
import { toast } from "@/components/ui/toast";

export default function TeamWorkerRemovePage() {
  const router = useRouter();
  const params = useParams();
  const id = typeof params.workerId === "string" ? params.workerId : "";

  const member = teamMemberById(id);
  if (!member) notFound();

  const checklist = workerExitChecklist(member.id);
  const [steps, setSteps] = React.useState({
    cancel: false,
    earnings: false,
    notify: false,
  });

  const canFinish =
    checklist.openAssignments === 0 &&
    checklist.pendingEarningsCad < 0.01 &&
    steps.cancel &&
    steps.earnings &&
    steps.notify;

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-5">
      <Link
        href={`/team/${member.id}`}
        className="text-sm font-semibold text-forest hover:text-gold"
      >
        ← Back to profile
      </Link>

      <Card className="p-6">
        <h2 className="font-serif text-xl text-forest">Remove worker</h2>
        <p className="mt-2 text-sm text-stone">
          Exit checklist before deactivation (mock). In production this would
          cascade to payroll and access control.
        </p>

        <ul className="mt-5 space-y-2 text-[13px] text-stone">
          <li>
            <strong>Open assignments:</strong>{" "}
            {checklist.openAssignments === 0 ? (
              <span className="text-[#0a7a0a]">None</span>
            ) : (
              <span className="text-danger">{checklist.openAssignments}</span>
            )}
          </li>
          <li>
            <strong>Pending earnings (CAD):</strong>{" "}
            {checklist.pendingEarningsCad < 0.01 ? (
              <span className="text-[#0a7a0a]">Settled</span>
            ) : (
              <span className="text-danger">
                ${checklist.pendingEarningsCad.toFixed(2)}
              </span>
            )}
          </li>
        </ul>

        <div className="mt-6 flex flex-col gap-3 text-[13px]">
          <label className="flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              checked={steps.cancel}
              onChange={(e) =>
                setSteps((s) => ({ ...s, cancel: e.target.checked }))
              }
            />
            <span>I&apos;ve cancelled or reassigned open work.</span>
          </label>
          <label className="flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              checked={steps.earnings}
              onChange={(e) =>
                setSteps((s) => ({ ...s, earnings: e.target.checked }))
              }
            />
            <span>Payroll / earnings are reconciled for this person.</span>
          </label>
          <label className="flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              checked={steps.notify}
              onChange={(e) =>
                setSteps((s) => ({ ...s, notify: e.target.checked }))
              }
            />
            <span>They&apos;ve been notified off-platform (mock acknowledgement).</span>
          </label>
        </div>

        <Button
          type="button"
          variant="danger"
          className="mt-6"
          disabled={!canFinish}
          onClick={() => {
            markWorkerRemoved(member.id);
            toast({
              tone: "success",
              title: "Worker removed",
              description: "Roster status → removed in this browser.",
            });
            router.push("/team");
          }}
        >
          Deactivate account
        </Button>
        {!canFinish ? (
          <p className="mt-2 text-[12px] text-stone">
            Clear open jobs &amp; pending payouts in the mock data, then check
            every box.
          </p>
        ) : null}
      </Card>
    </div>
  );
}
