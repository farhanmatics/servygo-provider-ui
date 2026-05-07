"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { DocumentStatusChip } from "@/components/ui/document-status-chip";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  recordDocReplacementRequest,
  teamMemberById,
  workerDocumentsSummary,
} from "@/lib/mock/team";
import { toast } from "@/components/ui/toast";

export default function TeamWorkerDocumentsPage() {
  const params = useParams();
  const id = typeof params.workerId === "string" ? params.workerId : "";

  const member = teamMemberById(id);
  if (!member) notFound();

  const docs = workerDocumentsSummary(member.id);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <Link
        href={`/team/${member.id}`}
        className="text-sm font-semibold text-forest hover:text-gold"
      >
        ← Back to profile
      </Link>

      <Card className="p-6">
        <h2 className="font-serif text-xl text-forest">
          Documents — {member.firstName} {member.lastName}
        </h2>
        <p className="mt-2 text-sm text-stone">
          Read-only for admins. Requesting replacement nudges the worker in this
          mock (logged locally).
        </p>

        <ul className="mt-5 flex flex-col gap-3">
          {docs.map((d) => (
            <li
              key={d.id}
              className="flex flex-col gap-2 rounded-xl border border-sand/70 bg-warm/25 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <Link
                  href={`/documents/${d.id}`}
                  className="font-medium text-forest hover:underline"
                >
                  {d.label}
                </Link>
                <p className="text-[12px] text-stone">
                  Expires{" "}
                  {d.expiresAt
                    ? new Date(d.expiresAt).toLocaleDateString()
                    : "—"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <DocumentStatusChip status={d.status} />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    recordDocReplacementRequest(member.id, d.id);
                    toast({
                      tone: "success",
                      title: "Replacement requested",
                      description: `${member.firstName} will see a nudge (mock).`,
                    });
                  }}
                >
                  Request replacement
                </Button>
              </div>
            </li>
          ))}
        </ul>
        {docs.length === 0 ? (
          <p className="mt-4 text-sm text-stone">No documents on file.</p>
        ) : null}
      </Card>
    </div>
  );
}
