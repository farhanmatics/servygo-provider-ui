"use client";

import type { ReactNode } from "react";
import * as React from "react";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { DocumentStatusChip } from "@/components/ui/document-status-chip";
import { StarRating } from "@/components/ui/star-rating";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WorkerActionRail } from "@/components/team/worker-action-rail";
import {
  teamMemberById,
  todaysJobsForWorker,
  workerDocumentsSummary,
  workerPerformanceBundle,
} from "@/lib/mock/team";
import { getAvailabilityFor, totalWeeklyHours } from "@/lib/mock/availability";

export default function TeamWorkerDetailPage() {
  const params = useParams();
  const id = typeof params.workerId === "string" ? params.workerId : "";
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  const member = teamMemberById(id);
  if (!member) notFound();

  const today = todaysJobsForWorker(member.id);
  const perf = workerPerformanceBundle(member.id);
  const docs = workerDocumentsSummary(member.id);
  const avail = getAvailabilityFor(member.id);
  const pendingDocs = docs.filter((d) =>
    ["missing", "pending-review", "expires-soon", "expired", "rejected"].includes(
      d.status
    )
  ).length;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl text-forest">
              {member.firstName} {member.lastName}
            </h2>
            <p className="text-sm text-stone">{member.title ?? member.role}</p>
            <p className="mt-1 text-[13px] text-mid">{member.email}</p>
          </div>
          <Badge
            tone={
              member.status === "active"
                ? "success"
                : member.status === "invited"
                  ? "warning"
                  : "sand"
            }
          >
            {member.status}
          </Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="p-4">
            <p className="text-[11px] font-semibold uppercase text-stone">
              Rating
            </p>
            {perf.snapshot.ratingCount > 0 ? (
              <div className="mt-2 flex items-center gap-2">
                <StarRating value={perf.snapshot.rating} />
                <span className="font-serif text-xl">
                  {perf.snapshot.rating.toFixed(1)}
                </span>
              </div>
            ) : (
              <p className="mt-2 text-stone">No reviews yet</p>
            )}
            <ButtonLink href={`/team/${member.id}/performance`}>
              Full performance
            </ButtonLink>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] font-semibold uppercase text-stone">
              Availability
            </p>
            <p className="mt-2 font-serif text-xl text-forest">
              {totalWeeklyHours(avail)} h / week
            </p>
            <p className="text-[12px] text-stone">
              {avail.weekly.length} window
              {avail.weekly.length === 1 ? "" : "s"}
            </p>
            <ButtonLink href={`/team/${member.id}/schedule`}>
              Override schedule
            </ButtonLink>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] font-semibold uppercase text-stone">
              Documents
            </p>
            <p className="mt-2 font-serif text-xl text-forest">
              {pendingDocs} attention
            </p>
            <p className="text-[12px] text-stone">
              {docs.length} file{docs.length === 1 ? "" : "s"} on record
            </p>
            <ButtonLink href={`/team/${member.id}/documents`}>
              Open folder
            </ButtonLink>
          </Card>
        </div>

        <Card className="p-5">
          <h3 className="font-semibold text-forest">Today&apos;s jobs</h3>
          {today.length === 0 ? (
            <p className="mt-2 text-sm text-stone">Nothing scheduled today.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {today.map((j) => (
                <li key={j.id}>
                  <Link
                    href={`/jobs/${j.id}`}
                    className="font-medium text-forest hover:text-gold hover:underline"
                  >
                    {j.title}
                  </Link>
                  <span className="text-[12px] text-stone">
                    {" "}
                    · {j.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold text-forest">Coverage &amp; categories</h3>
          <p className="mt-2 text-sm text-stone">
            {(member.coverageLabels ?? []).join(" · ") || "—"}
          </p>
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold text-forest">Document status</h3>
          <ul className="mt-3 flex flex-col gap-2">
            {docs.slice(0, 6).map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-2"
              >
                <Link
                  href={`/documents/${d.id}`}
                  className="text-[14px] text-forest hover:underline"
                >
                  {d.label}
                </Link>
                <DocumentStatusChip status={d.status} />
              </li>
            ))}
          </ul>
          {docs.length > 6 ? (
            <ButtonLink href={`/team/${member.id}/documents`}>
              View all
            </ButtonLink>
          ) : null}
        </Card>
      </div>

      <WorkerActionRail workerId={member.id} />
    </div>
  );
}

function ButtonLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="mt-3 inline-block text-[12px] font-semibold text-gold hover:underline"
    >
      {children}
    </Link>
  );
}
