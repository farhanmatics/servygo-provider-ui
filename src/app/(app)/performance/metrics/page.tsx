"use client";

import * as React from "react";
import { useAuth } from "@/lib/auth/auth-provider";
import { monthlyPerformanceTrend } from "@/lib/mock/performance";
import { Card } from "@/components/ui/card";

export default function PerformanceMetricsPage() {
  const { user } = useAuth();
  if (!user) return null;

  const rows = monthlyPerformanceTrend(user.id, 6);

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-stone">
        Month-over-month operational KPIs (FR-10 mock series). Figures are
        illustrative until live analytics ship.
      </p>

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-sand bg-warm/40">
              <th className="px-4 py-3 font-semibold text-forest">Month</th>
              <th className="px-3 py-3 font-semibold text-forest">
                Jobs completed
              </th>
              <th className="px-3 py-3 font-semibold text-forest">
                Avg rating
              </th>
              <th className="px-3 py-3 font-semibold text-forest">
                On-time %
              </th>
              <th className="px-3 py-3 font-semibold text-forest">
                Median response (min)
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.month} className="border-b border-sand/70">
                <td className="px-4 py-3 font-medium text-forest">{r.month}</td>
                <td className="px-3 py-3">{r.completedJobs}</td>
                <td className="px-3 py-3">{r.avgRating.toFixed(1)}</td>
                <td className="px-3 py-3">
                  {Math.round(r.onTimePct * 100)}%
                </td>
                <td className="px-3 py-3">{r.responseMedianMin}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
