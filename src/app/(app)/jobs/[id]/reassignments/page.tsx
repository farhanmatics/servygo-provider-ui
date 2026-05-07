"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import { findJobById, reassignmentsForJob } from "@/lib/mock/jobs";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ReassignmentLogPage() {
  const { persona } = useAuth();
  const params = useParams<{ id: string }>();
  const id = params?.id;
  if (!id || !persona) return null;

  const job = findJobById(id);
  if (!job) notFound();

  if (!can(persona, "jobs.assignToWorker")) {
    return (
      <Card className="p-8 text-center">
        <p className="font-serif text-xl text-forest">
          Internal audit — admins only
        </p>
        <p className="mt-2 text-sm text-mid">
          Reassignment history is visible to company admins and dispatchers.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href={`/jobs/${job.id}`}>Back to job</Link>
        </Button>
      </Card>
    );
  }

  const entries = reassignmentsForJob(job.id);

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
          Reassignment log
        </p>
        <p className="mt-1 font-serif text-xl text-forest">{job.title}</p>
        <p className="mt-0.5 text-xs text-mid">
          Internal audit — not shown to the customer (FR-4.4).
        </p>
      </Card>

      {entries.length === 0 ? (
        <Card className="grid place-items-center gap-2 p-10 text-center">
          <p className="font-serif text-xl text-forest">No reassignments</p>
          <p className="text-sm text-mid">
            This job has stayed with the same worker since it was created.
          </p>
          <Button asChild variant="outline" className="mt-2">
            <Link href={`/jobs/${job.id}/assign`}>Assign / reassign</Link>
          </Button>
        </Card>
      ) : (
        <Card className="p-0">
          <ol className="divide-y divide-sand/60">
            {entries.map((e, idx) => (
              <li
                key={e.id}
                className="flex items-start gap-4 p-5"
              >
                <div className="flex flex-col items-center pt-1">
                  <span
                    aria-hidden
                    className="grid h-8 w-8 place-items-center rounded-full bg-gold/15 text-[#7a6221]"
                  >
                    {entries.length - idx}
                  </span>
                  {idx < entries.length - 1 ? (
                    <span
                      aria-hidden
                      className="mt-1 h-8 w-px bg-sand/70"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-forest">
                    <span className="font-semibold">{e.actorName}</span>{" "}
                    {e.fromAssigneeName ? (
                      <>
                        reassigned from{" "}
                        <span className="font-semibold">
                          {e.fromAssigneeName}
                        </span>{" "}
                        to{" "}
                        <span className="font-semibold">
                          {e.toAssigneeName}
                        </span>
                      </>
                    ) : (
                      <>
                        assigned to{" "}
                        <span className="font-semibold">
                          {e.toAssigneeName}
                        </span>
                      </>
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-mid">
                    {new Date(e.occurredAt).toLocaleString()}
                  </p>
                  {e.reason ? (
                    <p className="mt-2 rounded-md bg-warm/40 px-3 py-2 text-sm text-mid">
                      “{e.reason}”
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </div>
  );
}
