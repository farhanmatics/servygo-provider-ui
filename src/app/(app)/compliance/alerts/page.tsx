"use client";

import * as React from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/auth-provider";
import {
  acknowledgeComplianceAlert,
  complianceAlertsForUser,
  DOCUMENT_KIND_LABEL,
  snoozeComplianceAlert,
  type ComplianceAlertSeverity,
} from "@/lib/mock/documents";
import { SEED_TEAM } from "@/lib/mock/seeds";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function severityLabel(s: ComplianceAlertSeverity): string {
  switch (s) {
    case "expired":
      return "Expired";
    case "7":
      return "≤ 7 days";
    case "30":
      return "≤ 30 days";
    case "60":
      return "≤ 60 days";
    default:
      return s;
  }
}

function severityTone(
  s: ComplianceAlertSeverity
): "danger" | "warning" | "sand" {
  if (s === "expired") return "danger";
  if (s === "7") return "danger";
  if (s === "30") return "warning";
  return "sand";
}

function ownerDisplayName(ownerId: string): string | null {
  const m = SEED_TEAM.find((t) => t.id === ownerId);
  if (m) return `${m.firstName} ${m.lastName}`;
  return null;
}

export default function ComplianceAlertsPage() {
  const { persona, user } = useAuth();
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  if (!persona || !user) return null;

  const rows = complianceAlertsForUser(persona, user.id);

  return (
    <div className="flex flex-col gap-4">
      {rows.length === 0 ? (
        <Card className="p-8 text-center text-sm text-stone">
          No active expiry alerts. You&apos;re all caught up (or reminders were
          acknowledged / snoozed in this browser).
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((r) => (
            <li key={r.id}>
              <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-forest">
                      {r.documentLabel}
                    </p>
                    <Badge tone={severityTone(r.severity)}>
                      {severityLabel(r.severity)}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[13px] text-stone">
                    {DOCUMENT_KIND_LABEL[r.kind]} · expires{" "}
                    {new Date(r.expiresAt).toLocaleDateString(undefined, {
                      dateStyle: "long",
                    })}
                    {r.daysRemaining >= 0 ? (
                      <>
                        {" "}
                        ({r.daysRemaining} day
                        {r.daysRemaining === 1 ? "" : "s"} left)
                      </>
                    ) : (
                      <> (past due)</>
                    )}
                  </p>
                  {persona === "company" && r.ownerId !== user.id ? (
                    <p className="mt-2 text-[12px] text-mid">
                      Owner:{" "}
                      {ownerDisplayName(r.ownerId) ?? (
                        <span className="font-mono text-[11px]">{r.ownerId}</span>
                      )}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  {r.ownerId === user.id ? (
                    <Button asChild variant="primary">
                      <Link href={`/documents/${r.documentId}/replace`}>
                        Re-upload
                      </Link>
                    </Button>
                  ) : (
                    <Button asChild variant="primary">
                      <Link href={`/documents/${r.documentId}`}>View</Link>
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      snoozeComplianceAlert(r.id, 3);
                      setTick((n) => n + 1);
                    }}
                  >
                    Snooze 3d
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      acknowledgeComplianceAlert(r.id);
                      setTick((n) => n + 1);
                    }}
                  >
                    Acknowledge
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
