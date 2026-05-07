"use client";

import * as React from "react";
import { notFound } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import {
  canViewTeamPerformance,
  teamPerformanceBoard,
} from "@/lib/mock/performance";
import { Card } from "@/components/ui/card";
import { StarRating } from "@/components/ui/star-rating";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";

type SortKey = "rating" | "completed" | "response";

export default function PerformanceTeamBoardPage() {
  const { persona } = useAuth();
  const [sort, setSort] = React.useState<SortKey>("rating");

  if (!persona) return null;
  if (!canViewTeamPerformance(persona)) {
    notFound();
  }

  const rows = teamPerformanceBoard();
  const sorted = [...rows].sort((a, b) => {
    if (sort === "rating") return b.rating - a.rating;
    if (sort === "completed") return b.completedJobs - a.completedJobs;
    return a.responseMedianMin - b.responseMedianMin;
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-prose text-sm text-stone">
          FR-10.5 — rank field workers by customer rating, throughput, and
          responsiveness (mock leaderboard).
        </p>
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-semibold text-stone">Sort by</span>
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="w-48"
          >
            <option value="rating">Star rating</option>
            <option value="completed">Jobs completed</option>
            <option value="response">Response time (fastest first)</option>
          </Select>
        </div>
      </div>

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[720px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-sand bg-warm/40">
              <th className="px-4 py-3 font-semibold text-forest">#</th>
              <th className="px-3 py-3 font-semibold text-forest">Worker</th>
              <th className="px-3 py-3 font-semibold text-forest">Tier</th>
              <th className="px-3 py-3 font-semibold text-forest">Rating</th>
              <th className="px-3 py-3 font-semibold text-forest">Reviews</th>
              <th className="px-3 py-3 font-semibold text-forest">Jobs</th>
              <th className="px-3 py-3 font-semibold text-forest">
                Median response
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, idx) => (
              <tr key={row.workerId} className="border-b border-sand/70">
                <td className="px-4 py-3 text-mid">{idx + 1}</td>
                <td className="px-3 py-3 font-medium text-forest">
                  {row.name}
                </td>
                <td className="px-3 py-3">
                  <Badge tone="sand">{row.tierLabel}</Badge>
                </td>
                <td className="px-3 py-3">
                  {row.ratingCount > 0 ? (
                    <div className="flex items-center gap-2">
                      <StarRating value={row.rating} size="sm" />
                      <span>{row.rating.toFixed(1)}</span>
                    </div>
                  ) : (
                    <span className="text-stone">—</span>
                  )}
                </td>
                <td className="px-3 py-3">{row.ratingCount}</td>
                <td className="px-3 py-3">{row.completedJobs}</td>
                <td className="px-3 py-3">{row.responseMedianMin} min</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
