"use client";

import * as React from "react";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import {
  riskFlagCategoryLabel,
  riskFlagStageLabel,
  riskFlagsForUser,
} from "@/lib/mock/performance";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function PerformanceFlagsPage() {
  const { user } = useAuth();
  if (!user) return null;

  const flags = riskFlagsForUser(user.id);

  return (
    <div className="flex flex-col gap-5">
      <Card className="border-sand bg-warm/35 p-5 text-sm leading-relaxed text-stone">
        <p className="font-semibold text-forest">FR-11.4 — visibility</p>
        <p className="mt-2">
          When Trust &amp; Safety opens a review, you&apos;ll see the category,
          stage, and summary here. This is <strong>not</strong> a verdict —
          appeals and evidence happen through the support channel in production.
        </p>
        <p className="mt-2">
          <strong>How to appeal (mock):</strong> email{" "}
          <a
            href="mailto:trust@servygo.test"
            className="font-semibold text-forest underline"
          >
            trust@servygo.test
          </a>{" "}
          with job IDs, timestamps, and any GPS / calendar proof. Reference the
          flag ID below.
        </p>
      </Card>

      {flags.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 p-10 text-center text-sm text-stone">
          <ShieldAlert className="h-8 w-8 text-mid" aria-hidden />
          <p>No active trust flags on your account in this demo.</p>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {flags.map((f) => (
            <li key={f.id}>
              <Card className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="warning">{riskFlagCategoryLabel(f.category)}</Badge>
                  <Badge tone="sand">{riskFlagStageLabel(f.stage)}</Badge>
                  <span className="text-[11px] text-stone">
                    Opened{" "}
                    {new Date(f.openedAt).toLocaleDateString(undefined, {
                      dateStyle: "medium",
                    })}
                  </span>
                </div>
                <p className="mt-3 font-mono text-[11px] text-mid">{f.id}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-forest">
                  {f.summary}
                </p>
                {f.appealDeadline ? (
                  <p className="mt-3 text-[13px] text-[#7a5a00]">
                    Suggested appeal window before{" "}
                    {new Date(f.appealDeadline).toLocaleDateString(undefined, {
                      dateStyle: "long",
                    })}
                    .
                  </p>
                ) : null}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
