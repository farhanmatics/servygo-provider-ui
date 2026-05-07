import type { Metadata } from "next";
import Link from "next/link";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { LegalEffectiveDate } from "@/components/legal/legal-effective-date";
import { ScrollReveal } from "@/components/system/scroll-reveal";

export const metadata: Metadata = {
  title: "Cookie policy · Servygo",
  description:
    "How Servygo uses cookies and similar technologies in the provider portal (draft).",
};

export default function CookiesPage() {
  return (
    <>
      <Eyebrow>Legal</Eyebrow>
      <SerifHeading as="h1" className="mt-2 text-[clamp(2rem,3vw,2.75rem)]">
        Cookie <em className="text-gold italic">policy</em>
      </SerifHeading>
      <div className="mt-6">
        <LegalEffectiveDate />
      </div>

      <ScrollReveal as="section" className="mt-10 space-y-4 text-[14px] leading-[1.75] text-stone">
        <h2 className="font-serif text-xl text-forest">1. Overview</h2>
        <p>
          We use cookies and similar storage (localStorage, sessionStorage) to
          run the provider portal securely, remember your preferences, and —
          only if you opt in — measure product usage. This page explains the
          categories you see in our consent banner.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">2. Categories</h2>
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong>Essential</strong> — required for sign-in, session integrity,
            fraud prevention, and load balancing. These cannot be disabled
            without breaking core functionality.
          </li>
          <li>
            <strong>Functional</strong> — remembers UI choices (e.g. consent
            decisions, draft form state in demos). Optional but improves
            experience.
          </li>
          <li>
            <strong>Analytics</strong> — helps us understand aggregate usage
            (e.g. feature adoption). Gated behind consent; see{" "}
            <code className="rounded bg-warm px-1 text-[13px] text-forest">
              track()
            </code>{" "}
            in our open codebase.
          </li>
          <li>
            <strong>Marketing</strong> — would support campaign measurement if
            enabled; off by default until you consent.
          </li>
        </ul>

        <h2 className="mt-8 font-serif text-xl text-forest">3. Managing choices</h2>
        <p>
          Use the consent banner controls to toggle non-essential categories.
          You can also clear site data in your browser; you may need to sign in
          again. See our{" "}
          <Link
            href="/legal/privacy"
            className="font-semibold text-forest underline decoration-gold/50 underline-offset-2"
          >
            Privacy policy
          </Link>{" "}
          for broader data practices.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">4. Contact</h2>
        <p>
          Questions:{" "}
          <a
            href="mailto:privacy@servygo.ca"
            className="font-semibold text-forest underline decoration-gold/50 underline-offset-2"
          >
            privacy@servygo.ca
          </a>
          .
        </p>
      </ScrollReveal>
    </>
  );
}
