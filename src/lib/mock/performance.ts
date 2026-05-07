import type { ProviderPersona } from "@/lib/auth/types";
import { findJobById } from "./jobs";
import {
  SEED_PERFORMANCE_SNAPSHOTS,
  SEED_RATINGS,
  SEED_RISK_FLAGS,
  SEED_TEAM,
} from "./seeds";
import type {
  MonthlyPerformanceStat,
  PerformanceSnapshot,
  RatingEntry,
  RiskFlag,
  RiskFlagCategory,
  RiskFlagStage,
} from "./types";

const STORAGE_REVIEW_RESPONSES = "servygo.mock.reviewResponses";

type ResponsePatch = { response?: string; respondedAt?: string };

function readResponsePatches(): Record<string, ResponsePatch> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_REVIEW_RESPONSES);
    return raw ? (JSON.parse(raw) as Record<string, ResponsePatch>) : {};
  } catch {
    return {};
  }
}

function writeResponsePatches(next: Record<string, ResponsePatch>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_REVIEW_RESPONSES,
      JSON.stringify(next)
    );
    window.dispatchEvent(new Event("storage"));
  } catch {
    /* ignore */
  }
}

function defaultSnapshot(userId: string): PerformanceSnapshot {
  return {
    userId,
    completedJobs: 0,
    onTimePct: 1,
    acceptanceRate: 0.85,
    cancellationRate: 0,
    responseMedianMin: 12,
    rating: 5,
    ratingCount: 0,
    rankingTier: "core",
    streakDays: 0,
  };
}

export function performanceSnapshotForUser(
  userId: string
): PerformanceSnapshot {
  return (
    SEED_PERFORMANCE_SNAPSHOTS.find((s) => s.userId === userId) ??
    defaultSnapshot(userId)
  );
}

/** Maps internal tier to customer-facing program labels (FR-10.4). */
export function tierProgramLabel(
  tier: PerformanceSnapshot["rankingTier"]
): string {
  switch (tier) {
    case "core":
      return "Standard";
    case "trusted":
      return "Verified";
    case "top":
      return "Premium";
    case "elite":
      return "Elite";
    default:
      return tier;
  }
}

export function allRatingsMerged(): RatingEntry[] {
  const patches = readResponsePatches();
  return SEED_RATINGS.map((r) => ({
    ...r,
    ...patches[r.id],
  }));
}

export function ratingsForProvider(providerId: string): RatingEntry[] {
  return allRatingsMerged()
    .filter((r) => r.providerId === providerId)
    .slice()
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export function submitReviewResponse(
  providerId: string,
  ratingId: string,
  body: string
): boolean {
  const row = allRatingsMerged().find(
    (r) => r.id === ratingId && r.providerId === providerId
  );
  if (!row || row.response) return false;
  const next = readResponsePatches();
  next[ratingId] = {
    response: body.trim(),
    respondedAt: new Date().toISOString(),
  };
  writeResponsePatches(next);
  return true;
}

export function jobTitleForRating(jobId: string): string | null {
  return findJobById(jobId)?.title ?? null;
}

export function monthlyPerformanceTrend(
  userId: string,
  months = 6
): MonthlyPerformanceStat[] {
  const snap = performanceSnapshotForUser(userId);
  const out: MonthlyPerformanceStat[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    d.setDate(1);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const phase = (i + userId.charCodeAt(0)) % 5;
    const jobsBase = Math.max(1, Math.round(snap.completedJobs / months));
    const jobs = Math.max(0, jobsBase + phase - 2);
    const ratingJitter = ((phase - 2) * 0.07) / 2;
    const otJitter = (phase - 2) * 0.015;
    const respJitter = phase - 2;
    out.push({
      month,
      completedJobs: jobs,
      avgRating: Math.round(Math.min(5, Math.max(3.6, snap.rating + ratingJitter)) * 10) / 10,
      onTimePct: Math.min(
        1,
        Math.max(0.75, snap.onTimePct + otJitter)
      ),
      responseMedianMin: Math.max(
        3,
        snap.responseMedianMin + respJitter
      ),
    });
  }
  return out;
}

const FLAG_CATEGORY_LABEL: Record<RiskFlagCategory, string> = {
  "gps-inconsistency": "GPS inconsistency",
  "cancellation-pattern": "Cancellation pattern",
  "bidding-pattern": "Bidding pattern",
  "customer-complaint": "Customer complaint",
};

const FLAG_STAGE_LABEL: Record<RiskFlagStage, string> = {
  intake: "Intake",
  triage: "Triage",
  investigation: "Investigation",
  resolution: "Resolution",
  appeal: "Appeal",
};

export function riskFlagCategoryLabel(c: RiskFlagCategory): string {
  return FLAG_CATEGORY_LABEL[c];
}

export function riskFlagStageLabel(s: RiskFlagStage): string {
  return FLAG_STAGE_LABEL[s];
}

export function riskFlagsForUser(userId: string): RiskFlag[] {
  return SEED_RISK_FLAGS.filter((f) => f.userId === userId).slice().sort(
    (a, b) =>
      new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime()
  );
}

export type TeamPerformanceRow = {
  workerId: string;
  name: string;
  rating: number;
  ratingCount: number;
  completedJobs: number;
  responseMedianMin: number;
  tier: PerformanceSnapshot["rankingTier"];
  tierLabel: string;
};

export function teamPerformanceBoard(): TeamPerformanceRow[] {
  const workers = SEED_TEAM.filter((m) => m.role === "worker");
  return workers
    .map((w) => {
      const snap = performanceSnapshotForUser(w.id);
      return {
        workerId: w.id,
        name: `${w.firstName} ${w.lastName}`,
        rating: snap.rating,
        ratingCount: snap.ratingCount,
        completedJobs: snap.completedJobs,
        responseMedianMin: snap.responseMedianMin,
        tier: snap.rankingTier,
        tierLabel: tierProgramLabel(snap.rankingTier),
      };
    })
    .sort((a, b) => b.rating - a.rating);
}

export function canViewTeamPerformance(persona: ProviderPersona): boolean {
  return persona === "company";
}
