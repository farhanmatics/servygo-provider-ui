import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { UtilityPageShell } from "@/components/system/utility-page-shell";

export const metadata: Metadata = {
  title: "Access denied · Servygo",
  robots: { index: false, follow: false },
};

export default function ForbiddenPage() {
  return (
    <UtilityPageShell
      eyebrow="403 · Forbidden"
      title={
        <>
          This area isn&apos;t <em className="text-gold italic">for your role.</em>
        </>
      }
      description={
        <p>
          Your account is signed in, but you don&apos;t have the capability
          needed for that screen. If you think this is a mistake, contact your
          organization admin or Servygo support.
        </p>
      }
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-pill bg-forest px-5 py-2.5 text-[13.5px] font-semibold text-cream transition-colors hover:bg-[#223d11]"
        >
          Dashboard
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 rounded-pill border border-sand bg-cream px-5 py-2.5 text-[13.5px] font-semibold text-forest hover:border-mid"
        >
          Switch account
        </Link>
      </div>
    </UtilityPageShell>
  );
}
