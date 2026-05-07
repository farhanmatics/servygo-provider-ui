"use client";

import * as React from "react";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import { companyWorkerRollup, formatMoney } from "@/lib/mock/earnings";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function CompanyEarningsPage() {
  const { persona } = useAuth();
  if (!persona) return null;
  if (!can(persona, "earnings.viewCompany")) notFound();

  const rows = companyWorkerRollup();

  function downloadCsv() {
    const header = [
      "Worker",
      "Jobs completed",
      "Gross",
      "Platform fees",
      "Tips",
      "Net to worker",
      "Net to org",
      "Currency",
    ];
    const lines = [
      header.join(","),
      ...rows.map((r) =>
        [
          `"${r.workerName}"`,
          r.jobsCompleted,
          r.gross,
          r.platformFees,
          r.tips,
          r.netToWorker,
          r.netToOrg,
          r.currency,
        ].join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `servygo-company-earnings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const sumGross = rows.reduce((s, r) => s + r.gross, 0);
  const sumOrg = rows.reduce((s, r) => s + r.netToOrg, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mid">
            Company financial dashboard (FR-8.7)
          </p>
          <h2 className="mt-1 font-serif text-2xl text-forest">
            Revenue by worker
          </h2>
          <p className="mt-1 text-sm text-stone">
            Mock roll-up of gross, platform fees, tips, and org share. Export is
            a client-generated CSV stub.
          </p>
        </div>
        <Button variant="outline" onClick={downloadCsv}>
          Export CSV
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Card className="p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
            Team gross (mock)
          </p>
          <p className="mt-1 font-serif text-2xl text-forest">
            {formatMoney(sumGross, "CAD")}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mid">
            Org share (mock)
          </p>
          <p className="mt-1 font-serif text-2xl text-forest">
            {formatMoney(sumOrg, "CAD")}
          </p>
        </Card>
      </div>

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-sand/60 bg-warm/50 text-[11px] font-semibold uppercase tracking-[0.08em] text-mid">
            <tr>
              <th className="px-4 py-3">Worker</th>
              <th className="px-4 py-3">Jobs</th>
              <th className="px-4 py-3">Gross</th>
              <th className="px-4 py-3">Fees</th>
              <th className="px-4 py-3">Tips</th>
              <th className="px-4 py-3">Worker net</th>
              <th className="px-4 py-3">Org net</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.workerId} className="border-b border-sand/40">
                <td className="px-4 py-3 font-medium text-forest">
                  {r.workerName}
                </td>
                <td className="px-4 py-3">{r.jobsCompleted}</td>
                <td className="px-4 py-3">{formatMoney(r.gross, r.currency)}</td>
                <td className="px-4 py-3">
                  {formatMoney(r.platformFees, r.currency)}
                </td>
                <td className="px-4 py-3">{formatMoney(r.tips, r.currency)}</td>
                <td className="px-4 py-3">
                  {formatMoney(r.netToWorker, r.currency)}
                </td>
                <td className="px-4 py-3">
                  {formatMoney(r.netToOrg, r.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
