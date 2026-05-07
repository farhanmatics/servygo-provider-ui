"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import { documentByIdForUser } from "@/lib/mock/documents";
import { SEED_TEAM } from "@/lib/mock/seeds";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DocumentStatusChip } from "@/components/ui/document-status-chip";
import { Badge } from "@/components/ui/badge";

function ownerLabel(ownerId: string): string | null {
  const m = SEED_TEAM.find((t) => t.id === ownerId);
  if (m) return `${m.firstName} ${m.lastName}`;
  return null;
}

export default function DocumentDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const { persona, user } = useAuth();
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  if (!persona || !user) return null;

  const doc = documentByIdForUser(id, persona, user.id);
  if (!doc) notFound();

  const teamName = ownerLabel(doc.ownerId);
  const showRenew =
    can(persona, "documents.uploadOwn") &&
    doc.ownerId === user.id &&
    (doc.status === "expired" ||
      doc.status === "rejected" ||
      doc.status === "expires-soon");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button asChild variant="outline" className="gap-2 px-2">
          <Link href="/documents">
            <ArrowLeft className="h-4 w-4" />
            Documents
          </Link>
        </Button>
        {persona === "company" && teamName && doc.ownerId !== user.id ? (
          <Badge tone="sand">Team · {teamName}</Badge>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-sand/60 bg-warm/40 px-5 py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl text-forest">{doc.label}</h2>
                <p className="mt-1 text-[13px] text-stone">
                  {doc.documentNumber ?? "No reference # on file"}
                </p>
              </div>
              <DocumentStatusChip status={doc.status} />
            </div>
            {doc.rejectionReason ? (
              <p className="mt-3 rounded-lg border border-danger/25 bg-danger/10 px-3 py-2 text-[13px] text-[#8c1028]">
                <strong>Rejection reason:</strong> {doc.rejectionReason}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-stone">
                Issuing authority
              </p>
              <p className="mt-1 text-[15px] text-forest">
                {doc.issuingAuthority ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-stone">
                Expires
              </p>
              <p className="mt-1 text-[15px] text-forest">
                {doc.expiresAt
                  ? new Date(doc.expiresAt).toLocaleDateString(undefined, {
                      dateStyle: "long",
                    })
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-stone">
                Uploaded
              </p>
              <p className="mt-1 text-[15px] text-forest">
                {doc.uploadedAt
                  ? new Date(doc.uploadedAt).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-stone">
                Verified
              </p>
              <p className="mt-1 text-[15px] text-forest">
                {doc.verifiedAt
                  ? new Date(doc.verifiedAt).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })
                  : "—"}
              </p>
            </div>
          </div>

          <div className="border-t border-sand/60 bg-cream px-5 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-stone">
              Preview
            </p>
            <div className="mt-3 flex min-h-[200px] items-center justify-center rounded-xl border border-dashed border-sand bg-warm/30 p-4">
              {doc.previewUrl ? (
                <Image
                  src={doc.previewUrl}
                  alt=""
                  width={320}
                  height={220}
                  className="max-h-[220px] w-auto object-contain"
                />
              ) : (
                <p className="text-sm text-stone">No preview for this row</p>
              )}
            </div>
          </div>
        </Card>

        <div className="flex flex-col gap-4">
          {showRenew ? (
            <Card className="p-5">
              <p className="font-semibold text-forest">Renewal</p>
              <p className="mt-2 text-sm text-stone">
                Guided re-upload resets review status and clears rejection
                notes after Trust &amp; Safety approves (mock).
              </p>
              <Button asChild variant="primary" className="mt-4 w-full gap-2">
                <Link href={`/documents/${doc.id}/replace`}>
                  <RefreshCw className="h-4 w-4" />
                  Replace document
                </Link>
              </Button>
            </Card>
          ) : doc.ownerId !== user.id ? (
            <Card className="p-5 text-sm text-stone">
              This file belongs to a team member. They must upload replacements
              from their own account.
            </Card>
          ) : null}

          <Card className="p-5">
            <p className="font-semibold text-forest">Admin decision log</p>
            <p className="mt-1 text-[12px] text-stone">
              FR-12.2 — reviewer actions (mock Servygo admin).
            </p>
            <ul className="mt-4 flex max-h-[420px] flex-col gap-3 overflow-y-auto text-[13px]">
              {(doc.decisionLog?.length ? doc.decisionLog : []).map(
                (e, idx) => (
                  <li
                    key={`${e.at}-${idx}`}
                    className="rounded-lg border border-sand/70 bg-warm/25 px-3 py-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold capitalize text-forest">
                        {e.action.replace(/-/g, " ")}
                      </span>
                      <span className="text-[11px] text-stone">
                        {new Date(e.at).toLocaleString(undefined, {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                    <p className="mt-1 text-stone">{e.actor}</p>
                    {e.detail ? (
                      <p className="mt-1 text-mid">{e.detail}</p>
                    ) : null}
                  </li>
                )
              )}
            </ul>
            {!doc.decisionLog?.length ? (
              <p className="mt-3 text-sm text-stone">No log entries yet.</p>
            ) : null}
          </Card>
        </div>
      </div>
    </div>
  );
}
