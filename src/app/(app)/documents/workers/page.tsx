"use client";

import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import {
  DOCUMENT_KIND_LABEL,
  workerDocumentMatrix,
} from "@/lib/mock/documents";
import { Card } from "@/components/ui/card";
import { DocumentStatusChip } from "@/components/ui/document-status-chip";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function WorkerDocumentsMatrixPage() {
  const { persona, user } = useAuth();
  const [filter, setFilter] = React.useState<
    "all" | "missing" | "expiring-soon"
  >("all");
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  if (!persona || !user) return null;

  if (!can(persona, "documents.manageOrg")) {
    notFound();
  }

  const rows = workerDocumentMatrix(persona, filter);
  const kinds = rows[0]?.cells.map((c) => c.kind) ?? [];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl text-forest">
            Team compliance matrix
          </h2>
          <p className="mt-1 max-w-prose text-sm text-stone">
            FR-12.6 — required field documents per worker. Tap a status to open
            the underlying file when it exists.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-semibold text-stone">Filter</span>
          <Select
            value={filter}
            onChange={(e) =>
              setFilter(e.target.value as typeof filter)
            }
            className="w-44"
          >
            <option value="all">All</option>
            <option value="missing">Missing / incomplete</option>
            <option value="expiring-soon">Expiring soon</option>
          </Select>
        </div>
      </div>

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-sand bg-warm/40">
              <th className="sticky left-0 z-[1] bg-warm/50 px-4 py-3 font-semibold text-forest">
                Worker
              </th>
              {kinds.map((k) => (
                <th key={k} className="px-3 py-3 font-semibold text-forest">
                  {DOCUMENT_KIND_LABEL[k]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.workerId} className="border-b border-sand/70">
                <td className="sticky left-0 z-[1] bg-cream px-4 py-3 font-medium text-forest">
                  {row.workerName}
                </td>
                {row.cells.map(({ kind, doc }) => (
                  <td key={kind} className="px-3 py-3 align-top">
                    {doc ? (
                      <Link href={`/documents/${doc.id}`} className="block">
                        <DocumentStatusChip status={doc.status} />
                        {doc.expiresAt ? (
                          <p className="mt-1 text-[11px] text-stone">
                            {new Date(doc.expiresAt).toLocaleDateString(
                              undefined,
                              { dateStyle: "medium" }
                            )}
                          </p>
                        ) : null}
                      </Link>
                    ) : (
                      <Badge tone="warning">Missing</Badge>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
