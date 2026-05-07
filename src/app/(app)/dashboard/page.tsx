"use client";

import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CalendarCheck2,
  Coins,
  FileBadge,
  Gauge,
  Star,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusDot } from "@/components/ui/status-dot";
import { useAuth } from "@/lib/auth/auth-provider";
import { personaLabel } from "@/lib/auth/capabilities";
import { dashboardSnapshotFor } from "@/lib/mock";
import type { DashboardSnapshot, JobStatus } from "@/lib/mock";

/**
 * Phase-A dashboard placeholder — confirms the end-to-end plumbing
 * (auth → persona → role-aware nav → mock data) works, and previews the
 * KPI strip + next actions that each persona will see in Phase B.
 */
export default function DashboardPage() {
  const { user, persona } = useAuth();
  if (!user || !persona) return null;

  const snapshot = dashboardSnapshotFor(persona, user.id);
  const kpis = buildKpis(persona, snapshot, user.ratingAverage);

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow tone="gold">{personaLabel(persona)} · Dashboard</Eyebrow>
          <SerifHeading as="h1" className="text-[clamp(2rem,3vw,2.5rem)]">
            Good to see you,{" "}
            <em className="text-gold italic">{user.firstName}</em>.
          </SerifHeading>
          <p className="max-w-prose text-[14px] text-stone">
            Here&apos;s what&apos;s moving right now. The full dashboard, with
            live maps, timelines and charts, ships in Phase B.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="sand">Mock data</Badge>
          <StatusDot
            tone={user.shiftActive ? "leaf" : "stone"}
            pulse={!!user.shiftActive}
          />
          <span className="text-[12px] text-stone">
            {user.shiftActive ? "On shift" : "Off shift"}
          </span>
        </div>
      </header>

      {/* KPI strip */}
      <section
        aria-label="Key performance indicators"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="flex flex-col gap-3 p-5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-stone">
                {kpi.label}
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-warm text-mid">
                <kpi.icon className="h-4 w-4" />
              </span>
            </div>
            <p className="font-serif text-[28px] leading-none text-forest">
              {kpi.value}
            </p>
            {kpi.hint && <p className="text-[12px] text-stone">{kpi.hint}</p>}
          </Card>
        ))}
      </section>

      {/* Up next + side column */}
      <section aria-label="Up next" className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl text-forest">Up next</h2>
              <p className="mt-0.5 text-[12.5px] text-stone">
                Scheduled jobs and offers awaiting acceptance.
              </p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-forest hover:underline"
            >
              Open board <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ul className="mt-5 space-y-3">
            {snapshot.upcoming.slice(0, 3).map((job) => (
              <li
                key={job.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-sand/70 bg-warm/30 p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-forest">
                    {job.title}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-stone">
                    {job.location.city} ·{" "}
                    {new Date(job.scheduledFor).toLocaleString([], {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <Badge tone={statusTone(job.status)}>
                  {labelForStatus(job.status)}
                </Badge>
              </li>
            ))}
            {snapshot.upcoming.length === 0 && (
              <li className="rounded-xl border border-dashed border-sand/80 bg-warm/20 p-4 text-[13px] text-stone">
                Nothing scheduled yet. Head to the job market or accept an
                invite to get moving.
              </li>
            )}
          </ul>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-forest">Inbox &amp; docs</h2>
            <Link
              href="/notifications"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-forest hover:underline"
            >
              All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="mt-5 space-y-3">
            {snapshot.notifications.slice(0, 3).map((note) => (
              <li
                key={note.id}
                className="flex items-start gap-2 rounded-lg border border-sand/60 bg-cream p-3 text-[12.5px]"
              >
                <span className="mt-1">
                  <StatusDot tone={note.read ? "stone" : "gold"} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-forest">
                    {note.title}
                  </span>
                  <span className="block truncate text-stone">
                    {note.body}
                  </span>
                </span>
              </li>
            ))}
            {snapshot.pendingDocs.length > 0 && (
              <li className="flex items-start gap-2 rounded-lg border border-warning/40 bg-[#fff7d9] p-3 text-[12.5px]">
                <FileBadge className="mt-0.5 h-4 w-4 text-[#7a5a00]" />
                <span>
                  {snapshot.pendingDocs.length} document
                  {snapshot.pendingDocs.length === 1 ? "" : "s"} need your
                  attention.{" "}
                  <Link
                    href="/documents"
                    className="font-semibold underline decoration-gold underline-offset-2"
                  >
                    Review
                  </Link>
                </span>
              </li>
            )}
          </ul>
        </Card>
      </section>
    </div>
  );
}

type Kpi = {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
};

function buildKpis(
  persona: "individual" | "company" | "worker",
  snapshot: DashboardSnapshot,
  rating?: number
): Kpi[] {
  const weekGross = formatCurrency(
    snapshot.earningsWeek.gross,
    snapshot.earningsWeek.currency
  );
  const monthGross = formatCurrency(
    snapshot.earningsMonth.gross,
    snapshot.earningsMonth.currency
  );

  if (persona === "company") {
    return [
      {
        label: "Today's jobs",
        value: String(snapshot.todayJobs.length),
        hint: `${snapshot.upcoming.length} more this week`,
        icon: Briefcase,
      },
      {
        label: "On the market",
        value: String(snapshot.marketJobs.length),
        icon: Gauge,
      },
      {
        label: "Gross (7d)",
        value: weekGross,
        hint: `${monthGross} / 30d`,
        icon: Coins,
      },
      {
        label: "Docs due",
        value: String(snapshot.pendingDocs.length),
        hint:
          snapshot.pendingDocs.length > 0 ? "Action needed" : "All current",
        icon: FileBadge,
      },
    ];
  }

  if (persona === "worker") {
    return [
      {
        label: "Today",
        value: String(snapshot.todayJobs.length),
        icon: Briefcase,
      },
      {
        label: "This week",
        value: String(snapshot.earningsWeek.jobs),
        icon: CalendarCheck2,
      },
      {
        label: "Earnings (7d)",
        value: weekGross,
        hint: `${monthGross} / 30d`,
        icon: Coins,
      },
      {
        label: "Rating",
        value: rating ? rating.toFixed(1) : "—",
        icon: Star,
      },
    ];
  }

  return [
    {
      label: "Today",
      value: String(snapshot.todayJobs.length),
      hint: `${snapshot.upcoming.length} upcoming`,
      icon: Briefcase,
    },
    {
      label: "Open market",
      value: String(snapshot.marketJobs.length),
      icon: Gauge,
    },
    {
      label: "Gross (7d)",
      value: weekGross,
      hint: `${monthGross} / 30d`,
      icon: Coins,
    },
    {
      label: "Rating",
      value: rating ? rating.toFixed(1) : "—",
      icon: Star,
    },
  ];
}

function formatCurrency(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `$${Math.round(amount).toLocaleString()}`;
  }
}

function statusTone(
  status: JobStatus
): "forest" | "gold" | "leaf" | "sand" | "info" | "success" | "warning" | "danger" {
  switch (status) {
    case "open":
    case "bidding":
      return "info";
    case "offered":
      return "gold";
    case "scheduled":
      return "forest";
    case "enroute":
    case "arrived":
    case "inProgress":
      return "leaf";
    case "paused":
      return "warning";
    case "awaitingConfirm":
      return "gold";
    case "completed":
      return "success";
    case "cancelled":
      return "sand";
    case "disputed":
      return "danger";
  }
}

function labelForStatus(status: JobStatus): string {
  switch (status) {
    case "open":
      return "Open";
    case "bidding":
      return "Bidding";
    case "offered":
      return "Offered";
    case "scheduled":
      return "Scheduled";
    case "enroute":
      return "En route";
    case "arrived":
      return "Arrived";
    case "inProgress":
      return "In progress";
    case "paused":
      return "Paused";
    case "awaitingConfirm":
      return "Awaiting confirm";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    case "disputed":
      return "Disputed";
  }
}
