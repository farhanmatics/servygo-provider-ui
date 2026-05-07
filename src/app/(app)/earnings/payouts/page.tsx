"use client";

import * as React from "react";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import { allPayouts, formatMoney } from "@/lib/mock/earnings";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PayoutHistoryPage() {
  const { persona, user } = useAuth();
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  if (!persona || !user) return null;

  if (!can(persona, "earnings.requestPayout")) {
    return (
      <Card className="max-w-lg p-6 text-sm text-stone">
        Payout history is managed by your employer for team accounts.
      </Card>
    );
  }

  const rows = allPayouts().filter((p) => p.requesterId === user.id);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-stone">
          Status model: queued → processing → paid (or failed) — FR-8.6.
        </p>
        <Button asChild variant="outline" size="sm">
          <Link href="/earnings/payout">New request</Link>
        </Button>
      </div>

      <ul className="flex flex-col gap-2">
        {rows.map((p) => (
          <li key={p.id}>
            <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold text-forest">
                  {formatMoney(p.amount, p.currency)}
                </p>
                <p className="text-[11px] text-stone">
                  Requested{" "}
                  {new Date(p.requestedAt).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                  {p.paidAt
                    ? ` · Paid ${new Date(p.paidAt).toLocaleDateString()}`
                    : null}
                </p>
                <p className="text-[11px] text-mid">To {p.destination}</p>
              </div>
              <Badge tone={toneForPayout(p.status)}>{p.status}</Badge>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}

function toneForPayout(
  s: string
): "gold" | "info" | "success" | "danger" | "sand" {
  switch (s) {
    case "paid":
      return "success";
    case "processing":
    case "queued":
      return "gold";
    case "failed":
      return "danger";
    default:
      return "sand";
  }
}
