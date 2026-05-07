"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, notFound, useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  getSuspendMeta,
  reactivateWorker,
  setWorkerSuspended,
  teamMemberById,
} from "@/lib/mock/team";
import { toast } from "@/components/ui/toast";

const REASONS = [
  "Policy review",
  "Customer safety hold",
  "Document expiry",
  "Attendance pattern",
  "Other",
] as const;

export default function TeamWorkerSuspendPage() {
  const router = useRouter();
  const params = useParams();
  const id = typeof params.workerId === "string" ? params.workerId : "";
  const [tick, setTick] = React.useState(0);
  const [reason, setReason] = React.useState<(typeof REASONS)[number]>(
    REASONS[0]
  );
  const [detail, setDetail] = React.useState("");
  const [until, setUntil] = React.useState("");
  const [ack, setAck] = React.useState(false);

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  const member = teamMemberById(id);
  if (!member) notFound();

  const meta = getSuspendMeta(member.id);

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-5">
      <Link
        href={`/team/${member.id}`}
        className="text-sm font-semibold text-forest hover:text-gold"
      >
        ← Back to profile
      </Link>

      <Card className="p-6">
        <h2 className="font-serif text-xl text-forest">
          Suspend or reactivate
        </h2>
        <p className="mt-2 text-sm text-stone">
          FR-12.3 alignment — mock suspension flips roster status to{" "}
          <strong>paused</strong> and stores a reason in this browser.
        </p>

        {meta ? (
          <div className="mt-4 rounded-lg border border-warning/30 bg-warning/15 p-3 text-[13px] text-[#7a5a00]">
            <strong>Active hold:</strong> {meta.reason}
            {meta.effectiveUntil
              ? ` · until ${new Date(meta.effectiveUntil).toLocaleDateString()}`
              : ""}
          </div>
        ) : null}

        <Field label="Reason" className="mt-5" htmlFor="rs">
          <select
            id="rs"
            className="flex h-12 w-full rounded-md border border-sand bg-cream px-4 text-[15px] text-forest"
            value={reason}
            onChange={(e) =>
              setReason(e.target.value as (typeof REASONS)[number])
            }
          >
            {REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Detail" className="mt-4" htmlFor="det">
          <Textarea
            id="det"
            rows={3}
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
          />
        </Field>
        <Field
          label="Effective until (optional)"
          className="mt-4"
          htmlFor="un"
        >
          <Input
            id="un"
            type="date"
            value={until}
            onChange={(e) => setUntil(e.target.value)}
          />
        </Field>
        <label className="mt-4 flex items-start gap-2 text-[13px]">
          <input
            type="checkbox"
            checked={ack}
            onChange={(e) => setAck(e.target.checked)}
          />
          I understand offers may pause immediately for this worker (mock).
        </label>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="danger"
            onClick={() => {
              if (!ack || !detail.trim()) {
                toast({
                  tone: "gold",
                  title: "Complete form",
                  description: "Add detail and confirm acknowledgement.",
                });
                return;
              }
              setWorkerSuspended(member.id, {
                reason: `${reason}: ${detail.trim()}`,
                effectiveUntil: until
                  ? new Date(until).toISOString()
                  : undefined,
                acknowledged: true,
              });
              setTick((n) => n + 1);
              toast({
                tone: "success",
                title: "Worker suspended",
                description: "Status → paused in mock roster.",
              });
              router.push(`/team/${member.id}`);
            }}
          >
            Apply suspension
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              reactivateWorker(member.id);
              setTick((n) => n + 1);
              toast({
                tone: "success",
                title: "Reactivated",
                description: "Hold cleared; set active if not invited.",
              });
              router.push(`/team/${member.id}`);
            }}
          >
            Clear hold &amp; reactivate
          </Button>
        </div>
      </Card>
    </div>
  );
}
