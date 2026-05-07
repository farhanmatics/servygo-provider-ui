import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Logo } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <main
      id="main"
      className="grid min-h-dvh place-items-center bg-cream px-6"
    >
      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-6 text-center motion-safe:animate-[fadeInUp_0.6s_var(--ease-brand)_both]">
        <Logo tone="forest" />
        <Eyebrow tone="gold">404 · page not found</Eyebrow>
        <SerifHeading as="h1" className="text-[clamp(2rem,4vw,3rem)]">
          This page has wandered <em>off the route sheet.</em>
        </SerifHeading>
        <p className="max-w-md text-[14.5px] leading-[1.6] text-stone">
          The link may be stale, or the page has moved to a new home. Let&apos;s
          get you back to somewhere useful.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-pill bg-forest px-5 py-2.5 text-[13.5px] font-semibold text-cream transition-colors hover:bg-[#223d11]"
          >
            Back to dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/help"
            className="inline-flex items-center gap-2 rounded-pill border border-sand bg-cream px-5 py-2.5 text-[13.5px] font-semibold text-forest hover:border-mid"
          >
            Visit help center
          </Link>
        </div>
      </div>
    </main>
  );
}
