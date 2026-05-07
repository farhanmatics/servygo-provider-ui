"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { firstExpiredDocument } from "@/lib/mock/documents";

/**
 * FR-12.3 — compliance hold when at least one scoped document is expired.
 * Distinct from `ActivationBanner` (onboarding / platform suspension).
 */
export function ComplianceSuspensionBanner() {
  const { persona, user } = useAuth();
  if (!persona || !user) return null;

  const doc = firstExpiredDocument(persona, user.id);
  if (!doc) return null;

  const isOwner = doc.ownerId === user.id;
  const primaryHref = isOwner
    ? `/documents/${doc.id}/replace`
    : `/documents/${doc.id}`;
  const primaryLabel = isOwner ? "Re-upload" : "Review document";

  return (
    <div className="border-b border-danger/25 bg-danger/12 px-4 py-2.5 text-[12.5px] text-[#8c1028] sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3">
        <AlertTriangle className="h-4 w-4 flex-none" aria-hidden />
        <p className="min-w-0 flex-1 leading-snug">
          <strong>Compliance hold.</strong>{" "}
          <span className="text-[#6b0d20]">
            {doc.label} is expired.
            {isOwner
              ? " New offers and payouts may be paused until you renew."
              : " A team document needs renewal — coordinate with the owner."}
          </span>
        </p>
        <Link
          href={primaryHref}
          className="inline-flex items-center gap-1 rounded-full border border-[#8c1028]/35 bg-cream px-3 py-1 font-semibold hover:bg-warm"
        >
          {primaryLabel}
          <ArrowRight className="h-3 w-3" />
        </Link>
        <Link
          href="/suspended"
          className="inline-flex items-center gap-1 text-[12px] font-semibold underline decoration-[#8c1028]/40 underline-offset-2 hover:decoration-[#8c1028]"
        >
          Status hub
        </Link>
        <Link
          href="/compliance/alerts"
          className="inline-flex items-center gap-1 text-[12px] font-semibold underline decoration-[#8c1028]/40 underline-offset-2 hover:decoration-[#8c1028]"
        >
          All alerts
        </Link>
      </div>
    </div>
  );
}
