/**
 * Earnings & payouts mock layer (FR-8).
 *
 * Wallet rows are scoped by `recipientId` / `requesterId` on seed objects.
 * Workers only see their own rows; company admins see org-fee lines tagged
 * with their admin user id plus the company dashboard rollup.
 */

import type { ProviderPersona } from "@/lib/auth/types";
import type {
  CompanyWorkerEarningsRow,
  EarningsEntry,
  PayoutRequest,
  WalletDeduction,
} from "./types";
import { uid } from "./delay";
import {
  SEED_COMPANY_WORKER_ROLLUP,
  SEED_EARNINGS,
  SEED_PAYOUTS,
  SEED_WALLET_DEDUCTIONS,
} from "./seeds";
import { performanceSnapshotForUser, tierProgramLabel } from "./performance";
import { formatCurrency } from "./jobs";

const KEY_PAYOUT_UPSERT = "servygo.provider.payouts.upserts";
const KEY_BANK = "servygo.provider.earnings.bank";

export const MIN_PAYOUT_CAD = 25;
export const PAYOUT_FEE_RATE = 0.0025;
export const PAYOUT_FEE_FIXED_CAD = 0.25;

export type BankAccountStub = {
  institution: string;
  last4: string;
  verified: boolean;
};

const DEFAULT_BANK: BankAccountStub = {
  institution: "Scotiabank",
  last4: "1234",
  verified: true,
};

function readPayoutUpserts(): PayoutRequest[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(KEY_PAYOUT_UPSERT);
    return raw ? (JSON.parse(raw) as PayoutRequest[]) : [];
  } catch {
    return [];
  }
}

function writePayoutUpserts(next: PayoutRequest[]) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY_PAYOUT_UPSERT, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

function readBank(): BankAccountStub | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(KEY_BANK);
    return raw ? (JSON.parse(raw) as BankAccountStub) : null;
  } catch {
    return null;
  }
}

function writeBank(next: BankAccountStub) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(KEY_BANK, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export function getBankAccount(): BankAccountStub {
  return readBank() ?? DEFAULT_BANK;
}

export function saveBankAccount(patch: Partial<BankAccountStub>): BankAccountStub {
  const next = { ...getBankAccount(), ...patch };
  writeBank(next);
  return next;
}

export function allPayouts(): PayoutRequest[] {
  return [...SEED_PAYOUTS, ...readPayoutUpserts()];
}

export function payoutsForUser(userId: string): PayoutRequest[] {
  return allPayouts().filter((p) => p.requesterId === userId);
}

/** Earnings ledger lines visible in this user's wallet. */
export function earningsEntriesForWallet(
  persona: ProviderPersona,
  userId: string
): EarningsEntry[] {
  return SEED_EARNINGS.filter((e) => e.recipientId === userId);
}

export function deductionsForUser(userId: string): WalletDeduction[] {
  return SEED_WALLET_DEDUCTIONS.filter((d) => d.recipientId === userId);
}

export type LedgerKind = "earning" | "tip" | "payout" | "deduction";

export type LedgerRow = {
  id: string;
  kind: LedgerKind;
  label: string;
  /** Signed: positive adds to wallet, negative removes (FR-8.2 segments). */
  amount: number;
  currency: string;
  occurredAt: string;
  jobId?: string;
};

export function ledgerForUser(
  persona: ProviderPersona,
  userId: string
): LedgerRow[] {
  const rows: LedgerRow[] = [];

  for (const e of earningsEntriesForWallet(persona, userId)) {
    rows.push({
      id: `${e.id}_net`,
      kind: "earning",
      label: `Job earning (${e.status})`,
      amount: e.net,
      currency: e.currency,
      occurredAt: e.earnedAt,
      jobId: e.jobId,
    });
    if (e.tip && e.tip > 0) {
      rows.push({
        id: `${e.id}_tip`,
        kind: "tip",
        label: "Customer tip",
        amount: e.tip,
        currency: e.currency,
        occurredAt: e.earnedAt,
        jobId: e.jobId,
      });
    }
  }

  for (const d of deductionsForUser(userId)) {
    rows.push({
      id: d.id,
      kind: "deduction",
      label: d.label,
      amount: -Math.abs(d.amount),
      currency: d.currency,
      occurredAt: d.occurredAt,
      jobId: d.jobId,
    });
  }

  for (const p of payoutsForUser(userId)) {
    rows.push({
      id: p.id,
      kind: "payout",
      label: `Payout · ${p.status}`,
      amount: -Math.abs(p.amount),
      currency: p.currency,
      occurredAt: p.paidAt ?? p.requestedAt,
    });
  }

  return rows.sort(
    (a, b) =>
      new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
  );
}

export type WalletSnapshot = {
  currency: string;
  /** Sum of pending job earnings (net + tips). */
  pendingEarnings: number;
  /** Cleared + held balances not yet paid out (mock: sum of non–paid-out job lines). */
  clearedBalance: number;
  /** Lifetime paid out from job lines (status paid-out). */
  lifetimePaidOutJobs: number;
  /** Simple running ledger sum for sanity chip. */
  impliedBalance: number;
  tierLabel: string;
};

export function walletSnapshot(
  persona: ProviderPersona,
  userId: string
): WalletSnapshot {
  const entries = earningsEntriesForWallet(persona, userId);
  const currency = entries[0]?.currency ?? "CAD";

  let pendingEarnings = 0;
  let clearedBalance = 0;
  let lifetimePaidOutJobs = 0;

  for (const e of entries) {
    const bundle = e.net + (e.tip ?? 0);
    if (e.status === "pending") pendingEarnings += bundle;
    else if (e.status === "cleared" || e.status === "held")
      clearedBalance += bundle;
    else if (e.status === "paid-out") lifetimePaidOutJobs += bundle;
  }

  const impliedBalance = Math.round(
    ledgerForUser(persona, userId).reduce((s, r) => s + r.amount, 0) * 100
  ) / 100;

  const perf = performanceSnapshotForUser(userId);
  const tierLabel = tierProgramLabel(perf.rankingTier);

  return {
    currency,
    pendingEarnings,
    clearedBalance,
    lifetimePaidOutJobs,
    impliedBalance,
    tierLabel,
  };
}

export type PeriodKey = "today" | "week" | "month" | "ytd";

export function periodBounds(key: PeriodKey, nowMs: number = Date.now()): {
  start: number;
  end: number;
} {
  const end = nowMs;
  const d = new Date(nowMs);
  if (key === "today") {
    d.setHours(0, 0, 0, 0);
    return { start: d.getTime(), end };
  }
  if (key === "week") {
    return { start: end - 7 * 24 * 60 * 60 * 1000, end };
  }
  if (key === "month") {
    return { start: end - 30 * 24 * 60 * 60 * 1000, end };
  }
  const y = new Date(d.getFullYear(), 0, 1).getTime();
  return { start: y, end };
}

export function ledgerInPeriod(
  persona: ProviderPersona,
  userId: string,
  key: PeriodKey
): { net: number; grossIn: number; outflow: number } {
  const { start, end } = periodBounds(key);
  const rows = ledgerForUser(persona, userId).filter((r) => {
    const t = new Date(r.occurredAt).getTime();
    return t >= start && t <= end;
  });
  let grossIn = 0;
  let outflow = 0;
  for (const r of rows) {
    if (r.amount >= 0) grossIn += r.amount;
    else outflow += Math.abs(r.amount);
  }
  return { net: grossIn - outflow, grossIn, outflow };
}

/** Last 7 days net per day for spark bars (no chart lib). */
export function last7DayBars(
  persona: ProviderPersona,
  userId: string
): { label: string; net: number }[] {
  const rows = ledgerForUser(persona, userId);
  const days: { label: string; net: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - i);
    const start = day.getTime();
    const end = start + 24 * 60 * 60 * 1000;
    let net = 0;
    for (const r of rows) {
      const t = new Date(r.occurredAt).getTime();
      if (t >= start && t < end) net += r.amount;
    }
    days.push({
      label: day.toLocaleDateString(undefined, { weekday: "short" }),
      net,
    });
  }
  return days;
}

export function payoutFeePreview(amount: number): {
  fee: number;
  youReceive: number;
} {
  const raw = amount * PAYOUT_FEE_RATE + PAYOUT_FEE_FIXED_CAD;
  const fee = Math.round(raw * 100) / 100;
  const youReceive = Math.max(0, Math.round((amount - fee) * 100) / 100);
  return { fee, youReceive };
}

export function requestPayout(params: {
  requesterId: string;
  amount: number;
  destination: string;
}): PayoutRequest {
  const p: PayoutRequest = {
    id: uid("pay"),
    amount: params.amount,
    currency: "CAD",
    requestedAt: new Date().toISOString(),
    status: "queued",
    destination: params.destination,
    requesterId: params.requesterId,
  };
  const next = [...readPayoutUpserts(), p];
  writePayoutUpserts(next);
  return p;
}

export function entriesForJob(
  jobId: string,
  userId: string
): EarningsEntry[] {
  return SEED_EARNINGS.filter(
    (e) => e.jobId === jobId && e.recipientId === userId
  );
}

export function jobEarningsBreakdown(
  jobId: string,
  userId: string
): {
  entries: EarningsEntry[];
  gross: number;
  fees: number;
  tips: number;
  net: number;
} | null {
  const entries = entriesForJob(jobId, userId);
  if (entries.length === 0) return null;
  let gross = 0;
  let fees = 0;
  let tips = 0;
  let net = 0;
  for (const e of entries) {
    gross += e.gross;
    fees += e.fees;
    tips += e.tip ?? 0;
    net += e.net;
  }
  return { entries, gross, fees, tips, net };
}

export function companyWorkerRollup(): CompanyWorkerEarningsRow[] {
  return SEED_COMPANY_WORKER_ROLLUP;
}

export function formatMoney(amount: number, currency: string = "CAD"): string {
  return formatCurrency(amount, currency);
}

export function workerTipsTotal(userId: string): number {
  return SEED_EARNINGS.filter((e) => e.recipientId === userId).reduce(
    (s, e) => s + (e.tip ?? 0),
    0
  );
}

export function workerPaidOutTotal(userId: string): number {
  return SEED_EARNINGS.filter(
    (e) => e.recipientId === userId && e.status === "paid-out"
  ).reduce((s, e) => s + e.net + (e.tip ?? 0), 0);
}
