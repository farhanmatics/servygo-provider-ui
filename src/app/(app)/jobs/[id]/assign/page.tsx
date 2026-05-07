"use client";

import * as React from "react";
import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import {
  assignJobToWorker,
  findJobById,
  rankWorkersForJob,
  reassignmentsForJob,
  type WorkerMatch,
} from "@/lib/mock/jobs";
import { SEED_TEAM } from "@/lib/mock/seeds";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

export default function AssignJobPage() {
  const router = useRouter();
  const { persona, user } = useAuth();
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [selected, setSelected] = React.useState<string | null>(null);
  const [reason, setReason] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  if (!id || !persona || !user) return null;
  const job = findJobById(id);
  if (!job) notFound();

  // Gate hard — only company admins can assign. Other personas get a
  // friendly redirect.
  if (!can(persona, "jobs.assignToWorker")) {
    return (
      <Card className="p-8 text-center">
        <p className="font-serif text-xl text-forest">
          Assigning work is for company admins
        </p>
        <p className="mt-2 text-sm text-mid">
          Switch to a company persona from the topbar or head back to the job.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href={`/jobs/${job.id}`}>Back to job</Link>
        </Button>
      </Card>
    );
  }

  const workers = SEED_TEAM.filter(
    (m) => m.role === "worker" && m.status === "active"
  ).map((m) => ({
    id: m.id,
    name: `${m.firstName} ${m.lastName}`,
    title: m.title,
    rating: m.rating,
  }));

  const ranked = rankWorkersForJob(job, workers).sort(
    (a, b) => b.score - a.score
  );

  const history = reassignmentsForJob(job.id);

  function doAssign() {
    if (!selected || !user) return;
    const worker = workers.find((w) => w.id === selected);
    if (!worker) return;
    setSubmitting(true);
    assignJobToWorker(
      job!.id,
      worker.id,
      worker.name,
      user.id,
      `${user.firstName} ${user.lastName}`,
      reason.trim() || undefined
    );
    toast({
      tone: "success",
      title: "Worker assigned",
      description: `${worker.name} now owns this job.`,
    });
    setTimeout(() => {
      setSubmitting(false);
      router.push(`/jobs/${job!.id}`);
      router.refresh();
    }, 200);
  }

  return (
    <div className="flex flex-col gap-5">
      <Link
        href={`/jobs/${job.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-gold"
      >
        <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" aria-hidden>
          <path
            d="M12 8H4m0 0 3-3m-3 3 3 3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Back to job
      </Link>

      <Card className="p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-mid">
          Assign
        </p>
        <p className="mt-1 font-serif text-xl text-forest">{job.title}</p>
        <p className="mt-0.5 text-xs text-mid">
          {job.location.label} ·{" "}
          {new Date(job.scheduledFor).toLocaleString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-mid">
            Matched workers
          </p>
          <ul className="grid gap-2">
            {ranked.map((m) => (
              <WorkerRow
                key={m.userId}
                match={m}
                isCurrent={job.assignedTo === m.userId}
                selected={selected === m.userId}
                onSelect={() => setSelected(m.userId)}
              />
            ))}
          </ul>
        </div>

        <Card className="p-5 md:sticky md:top-24 h-fit">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-mid">
            Assignment note
          </p>
          <Textarea
            rows={3}
            className="mt-2"
            placeholder="Optional — shown only on the internal reassignment log."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />

          <Button
            className="mt-4"
            variant="primary"
            onClick={doAssign}
            disabled={!selected || submitting}
            full
          >
            {job.assignedTo ? "Reassign to selected" : "Assign to selected"}
          </Button>

          {history.length > 0 ? (
            <div className="mt-5 border-t border-sand/60 pt-4">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-mid">
                Recent changes
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-mid">
                {history.slice(0, 3).map((h) => (
                  <li key={h.id}>
                    <span className="font-semibold text-forest">
                      {h.toAssigneeName}
                    </span>{" "}
                    · {relativeTime(h.occurredAt)}
                  </li>
                ))}
              </ul>
              <Button
                asChild
                variant="link"
                size="sm"
                className="mt-2 h-auto p-0 text-xs"
              >
                <Link href={`/jobs/${job.id}/reassignments`}>
                  See full log →
                </Link>
              </Button>
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}

function WorkerRow({
  match,
  isCurrent,
  selected,
  onSelect,
}: {
  match: WorkerMatch;
  isCurrent: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className={
          "flex w-full items-start justify-between gap-4 rounded-lg border px-4 py-3 text-left transition-all " +
          (selected
            ? "border-gold bg-gold/10 shadow-sm"
            : "border-sand/70 bg-cream hover:border-mid hover:bg-warm/40")
        }
      >
        <div className="flex items-start gap-3">
          <Avatar name={match.name} size="md" />
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-forest">{match.name}</p>
              {isCurrent ? (
                <Badge tone="sand" className="text-[9px]">
                  Current
                </Badge>
              ) : null}
            </div>
            {match.title ? (
              <p className="text-xs text-mid">{match.title}</p>
            ) : null}
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {match.reasons.map((r, i) => (
                <span
                  key={`r-${i}`}
                  className="rounded-pill bg-leaf/10 px-2 py-0.5 text-[10px] font-semibold text-[#2f5c12]"
                >
                  {r}
                </span>
              ))}
              {match.conflicts.map((r, i) => (
                <span
                  key={`c-${i}`}
                  className="rounded-pill bg-warning/20 px-2 py-0.5 text-[10px] font-semibold text-[#7a5a00]"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="font-serif text-xl text-forest">{match.score}</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-mid">
            Match
          </p>
        </div>
      </button>
    </li>
  );
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}
