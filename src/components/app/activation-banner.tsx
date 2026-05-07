"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, Clock } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";

/**
 * Sticky top-of-app banner shown to providers whose account is still
 * `pending-verification` or `rejected`. Inactive accounts keep full
 * read-only access to the UI but we want the state visible on every
 * page so there's no confusion about why jobs/bids/payouts are gated.
 */
export function ActivationBanner() {
  const { user } = useAuth();
  const status = user?.activationStatus;
  if (!status || status === "active" || status === "onboarding") return null;

  if (status === "pending-verification") {
    return (
      <div className="bg-warning/25 px-4 py-2 text-[12.5px] text-[#7a5a00] sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3">
          <Clock className="h-4 w-4 flex-none" />
          <p className="flex-1">
            <strong>Inactive — verification in progress.</strong> You can
            browse the app in read-only mode. Jobs, bids, and payouts
            unlock once our admin team approves your documents.
          </p>
          <Link
            href="/pending-verification"
            className="inline-flex items-center gap-1 rounded-full border border-[#7a5a00]/30 bg-cream px-3 py-1 font-semibold hover:bg-warm"
          >
            View status
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    );
  }

  if (status === "rejected") {
    return (
      <div className="bg-danger/15 px-4 py-2 text-[12.5px] text-[#8c1028] sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3">
          <AlertTriangle className="h-4 w-4 flex-none" />
          <p className="flex-1">
            <strong>Verification rejected.</strong>{" "}
            {user?.activationNote ??
              "Fix the flagged items and resubmit for review."}
          </p>
          <Link
            href="/pending-verification"
            className="inline-flex items-center gap-1 rounded-full border border-[#8c1028]/30 bg-cream px-3 py-1 font-semibold hover:bg-warm"
          >
            Review
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    );
  }

  if (status === "suspended") {
    return (
      <div className="bg-danger/15 px-4 py-2 text-[12.5px] text-[#8c1028] sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3">
          <AlertTriangle className="h-4 w-4 flex-none" />
          <p className="min-w-0 flex-1">
            <strong>Account suspended.</strong>{" "}
            {user?.activationNote ??
              "Reach out to support@servygo.ca to resolve."}
          </p>
          <Link
            href="/suspended"
            className="inline-flex items-center gap-1 rounded-full border border-[#8c1028]/30 bg-cream px-3 py-1 font-semibold hover:bg-warm"
          >
            Details
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    );
  }

  return null;
}
