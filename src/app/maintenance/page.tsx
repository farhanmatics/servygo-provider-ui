import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { UtilityPageShell } from "@/components/system/utility-page-shell";

export const metadata: Metadata = {
  title: "Maintenance · Servygo",
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return (
    <UtilityPageShell
      eyebrow="Maintenance"
      title={
        <>
          We&apos;ll be <em className="text-gold italic">right back.</em>
        </>
      }
      description={
        <p>
          The provider portal is temporarily unavailable while we ship updates
          or restore systems. Thank you for your patience.
        </p>
      }
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-pill bg-forest px-5 py-2.5 text-[13.5px] font-semibold text-cream transition-colors hover:bg-[#223d11]"
        >
          Try again
          <ArrowRight className="h-4 w-4" />
        </Link>
        <a
          href="mailto:support@servygo.ca"
          className="inline-flex items-center gap-2 rounded-pill border border-sand bg-cream px-5 py-2.5 text-[13.5px] font-semibold text-forest hover:border-mid"
        >
          Email support
        </a>
      </div>
    </UtilityPageShell>
  );
}
