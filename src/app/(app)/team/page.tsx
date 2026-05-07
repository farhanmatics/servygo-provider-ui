"use client";

import * as React from "react";
import Link from "next/link";
import {
  filterRoster,
  teamRoster,
  type RosterFilters,
} from "@/lib/mock/team";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { TeamMember } from "@/lib/mock/types";

function statusTone(s: TeamMember["status"]): "success" | "warning" | "sand" | "danger" {
  switch (s) {
    case "active":
      return "success";
    case "invited":
      return "warning";
    case "paused":
      return "danger";
    default:
      return "sand";
  }
}

export default function TeamRosterPage() {
  const [tick, setTick] = React.useState(0);
  const [filters, setFilters] = React.useState<RosterFilters>({
    query: "",
    status: "all",
    role: "all",
    coverage: "",
  });

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  const rows = filterRoster(teamRoster(), filters);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1">
          <label className="text-[11px] font-semibold text-stone" htmlFor="q">
            Search
          </label>
          <Input
            id="q"
            className="mt-1"
            placeholder="Name, email, title"
            value={filters.query}
            onChange={(e) =>
              setFilters((f) => ({ ...f, query: e.target.value }))
            }
          />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-stone" htmlFor="st">
            Status
          </label>
          <Select
            id="st"
            className="mt-1 w-40"
            value={filters.status}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                status: e.target.value as RosterFilters["status"],
              }))
            }
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="invited">Invited</option>
            <option value="paused">Paused</option>
          </Select>
        </div>
        <div>
          <label className="text-[11px] font-semibold text-stone" htmlFor="ro">
            Role
          </label>
          <Select
            id="ro"
            className="mt-1 w-40"
            value={filters.role}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                role: e.target.value as RosterFilters["role"],
              }))
            }
          >
            <option value="all">All</option>
            <option value="worker">Worker</option>
            <option value="dispatcher">Dispatcher</option>
            <option value="admin">Admin</option>
          </Select>
        </div>
        <div className="min-w-[180px]">
          <label className="text-[11px] font-semibold text-stone" htmlFor="cov">
            Coverage contains
          </label>
          <Input
            id="cov"
            className="mt-1"
            placeholder="e.g. Saskatoon"
            value={filters.coverage}
            onChange={(e) =>
              setFilters((f) => ({ ...f, coverage: e.target.value }))
            }
          />
        </div>
      </div>

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[720px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-sand bg-warm/40">
              <th className="px-4 py-3 font-semibold text-forest">Name</th>
              <th className="px-3 py-3 font-semibold text-forest">Role</th>
              <th className="px-3 py-3 font-semibold text-forest">Status</th>
              <th className="px-3 py-3 font-semibold text-forest">Coverage</th>
              <th className="px-3 py-3 font-semibold text-forest">Jobs</th>
              <th className="px-3 py-3 font-semibold text-forest">Rating</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id} className="border-b border-sand/70">
                <td className="px-4 py-3">
                  <Link
                    href={`/team/${m.id}`}
                    className="font-medium text-forest hover:text-gold hover:underline"
                  >
                    {m.firstName} {m.lastName}
                  </Link>
                  <p className="text-[12px] text-stone">{m.email}</p>
                </td>
                <td className="px-3 py-3 capitalize">{m.role}</td>
                <td className="px-3 py-3">
                  <Badge tone={statusTone(m.status)}>{m.status}</Badge>
                </td>
                <td className="px-3 py-3 text-stone">
                  {(m.coverageLabels ?? []).join(", ") || "—"}
                </td>
                <td className="px-3 py-3">{m.completedJobs}</td>
                <td className="px-3 py-3">
                  {m.rating > 0 ? m.rating.toFixed(1) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
