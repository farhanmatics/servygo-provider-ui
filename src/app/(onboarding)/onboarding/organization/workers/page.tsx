"use client";

import { Info, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { WorkerRow } from "@/components/onboarding/worker-row";
import { StepNav } from "@/components/onboarding/step-nav";
import { uid } from "@/lib/mock/delay";
import { useOrganizationRegistration } from "@/lib/onboarding/registration-provider";
import type { OrgWorkerDraft } from "@/lib/onboarding/types";

export default function OrgWorkersStep() {
  const { draft, patch } = useOrganizationRegistration();
  const workers = draft.workers ?? [];

  const replaceAll = (next: OrgWorkerDraft[]) => patch({ workers: next });

  const addWorker = () => {
    const row: OrgWorkerDraft = {
      tempId: uid("w"),
      firstName: "",
      lastName: "",
      email: "",
      documents: [],
    };
    replaceAll([...workers, row]);
  };

  const updateWorker = (idx: number, next: OrgWorkerDraft) => {
    const copy = [...workers];
    copy[idx] = next;
    replaceAll(copy);
  };

  const removeWorker = (idx: number) => {
    const copy = [...workers];
    copy.splice(idx, 1);
    replaceAll(copy);
  };

  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <header>
        <h2 className="text-[20px] font-semibold text-forest">
          Step 4 · Seed your roster
          <span className="ml-2 rounded-full bg-warm px-2 py-0.5 text-[11px] font-medium text-stone">
            Optional
          </span>
        </h2>
        <p className="mt-1 text-[13px] text-stone">
          Add the workers you want to get started with. For each person
          you add, upload their ID and background check now — they stay{" "}
          <strong>Invited · Inactive</strong> until admin verifies their
          documents.
        </p>
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-gold/30 bg-gold/10 p-4 text-[13px] text-[#7a6221]">
        <Info className="mt-0.5 h-4 w-4 flex-none" />
        <div>
          <p className="font-semibold">
            The organisation uploads every worker&apos;s documents.
          </p>
          <p className="mt-0.5 text-[12.5px] leading-[1.55]">
            Workers never upload their own ID or criminal record check —
            that&apos;s your responsibility so we can vouch for their
            verification. Workers can add their own availability and
            photos later.
          </p>
        </div>
      </div>

      {workers.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-sand bg-warm/40 p-10 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-warm text-mid">
            <Users className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[14px] font-semibold text-forest">
              No workers added yet
            </p>
            <p className="mx-auto mt-1 max-w-[26rem] text-[12.5px] text-stone">
              You can finish onboarding without anyone on the roster — add
              them now, or invite them later from Team &rsaquo; Invite.
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={addWorker}
            className="!gap-1.5"
          >
            <Plus className="h-4 w-4" />
            Add your first worker
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {workers.map((w, i) => (
            <WorkerRow
              key={w.tempId}
              value={w}
              onChange={(next) => updateWorker(i, next)}
              onRemove={() => removeWorker(i)}
              defaultOpen={!w.firstName}
            />
          ))}
          <Button
            type="button"
            variant="subtle"
            size="sm"
            onClick={addWorker}
            className="self-start !gap-1.5"
          >
            <Plus className="h-4 w-4" />
            Add another worker
          </Button>
        </div>
      )}

      <StepNav />
    </Card>
  );
}
