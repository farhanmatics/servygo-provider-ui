/**
 * Barrel export for the mock data layer.
 *
 * Anywhere in the app that would normally fetch from an API should import
 * from `@/lib/mock` — that way the transition to real endpoints is a single
 * change.
 */

export * from "./types";
export * from "./delay";
export * from "./seeds";
export * from "./availability";
export * from "./jobs";
export * from "./messages";
export * from "./earnings";
export * from "./documents";
export * from "./performance";
export * from "./team";
export * from "./profile-settings";

import type { ProviderPersona } from "@/lib/auth/types";
import { SEED_NOTIFICATIONS } from "./seeds";
import { documentsForScope } from "./documents";
import { allJobs } from "./jobs";
import { earningsEntriesForWallet } from "./earnings";
import { unreadMessageTotalForPersona } from "./messages";
import type { DashboardSnapshot, Job } from "./types";

/**
 * Quick aggregate helper the dashboard page calls. Filters the seed data by
 * persona so each role lands on something plausible.
 */
export function dashboardSnapshotFor(
  persona: ProviderPersona,
  userId: string
): DashboardSnapshot {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

  const jobsPool = allJobs();
  const ownedJobs =
    persona === "company"
      ? jobsPool
      : jobsPool.filter(
          (j) => j.assignedTo === userId || j.status === "offered"
        );

  const todayJobs = ownedJobs.filter((j) => {
    const t = new Date(j.scheduledFor).getTime();
    return t >= todayStart.getTime() && t < todayEnd.getTime();
  });

  const upcoming = ownedJobs
    .filter(
      (j) =>
        new Date(j.scheduledFor).getTime() >= todayEnd.getTime() &&
        ["scheduled", "offered", "bidding"].includes(j.status)
    )
    .slice(0, 5);

  const marketJobs = jobsPool.filter((j) => j.status === "open").slice(0, 6);

  const pendingDocs = documentsForScope(persona, userId).filter(
    (d) =>
      d.status === "missing" ||
      d.status === "pending-review" ||
      d.status === "expires-soon" ||
      d.status === "expired" ||
      d.status === "rejected"
  );

  const earningsPool = earningsEntriesForWallet(persona, userId);
  const earningsWeek = aggregate(
    earningsPool.filter(
      (e) => new Date(e.earnedAt).getTime() >= Date.now() - 7 * 24 * 3600 * 1000
    )
  );
  const earningsMonth = aggregate(
    earningsPool.filter(
      (e) =>
        new Date(e.earnedAt).getTime() >= Date.now() - 30 * 24 * 3600 * 1000
    )
  );

  return {
    persona,
    todayJobs,
    upcoming,
    marketJobs,
    pendingDocs,
    earningsWeek,
    earningsMonth,
    notifications: SEED_NOTIFICATIONS.slice(0, 4),
  };
}

function aggregate(entries: { gross: number; net: number }[]) {
  return {
    gross: entries.reduce((sum, e) => sum + e.gross, 0),
    net: entries.reduce((sum, e) => sum + e.net, 0),
    currency: "CAD" as const,
    jobs: entries.length,
  };
}

/** Count of unread notifications — used by the topbar pill. */
export function unreadNotificationCount(): number {
  return SEED_NOTIFICATIONS.filter((n) => !n.read).length;
}

/**
 * Count of unread inbox rows — used by the sidebar badge.
 * Only threads the current persona can see (active bookings + optional team).
 */
export function unreadMessageCount(
  persona?: ProviderPersona,
  userId?: string
): number {
  if (!persona || !userId) return 0;
  return unreadMessageTotalForPersona(persona, userId);
}

/** Lookup helpers that shape mock data into the right view-model. */
export function findJob(id: string): Job | undefined {
  return allJobs().find((j) => j.id === id);
}
