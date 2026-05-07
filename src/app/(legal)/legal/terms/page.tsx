import type { Metadata } from "next";
import Link from "next/link";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { LegalEffectiveDate } from "@/components/legal/legal-effective-date";
import { ScrollReveal } from "@/components/system/scroll-reveal";

export const metadata: Metadata = {
  title: "Terms of service · Servygo",
  description: "Provider terms for using the Servygo marketplace (draft).",
};

export default function TermsPage() {
  return (
    <>
      <Eyebrow>Legal</Eyebrow>
      <SerifHeading as="h1" className="mt-2 text-[clamp(2rem,3vw,2.75rem)]">
        Terms of <em className="text-gold italic">service</em>
      </SerifHeading>
      <div className="mt-6">
        <LegalEffectiveDate />
      </div>

      <ScrollReveal as="section" className="mt-10 space-y-4 text-[14px] leading-[1.75] text-stone">
        <h2 className="font-serif text-xl text-forest">1. Agreement</h2>
        <p>
          By accessing the Servygo provider portal or accepting work through
          Servygo, you agree to these Terms and the policies linked here,
          including our{" "}
          <Link
            href="/legal/privacy"
            className="font-semibold text-forest underline decoration-gold/50 underline-offset-2"
          >
            Privacy policy
          </Link>{" "}
          and{" "}
          <Link
            href="/legal/worker-agreement"
            className="font-semibold text-forest underline decoration-gold/50 underline-offset-2"
          >
            Worker agreement
          </Link>{" "}
          (where you join as an invited worker).
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">2. The service</h2>
        <p>
          Servygo provides software, payments tooling, and marketplace matching.
          You are an independent business or an employee/contractor of a company
          customer of Servygo — not our employee. Nothing in these Terms creates
          a partnership, franchise, or joint venture.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          3. Account &amp; eligibility
        </h2>
        <p>
          You must provide accurate information, keep credentials secure, and
          maintain required licences and insurance. We may suspend or terminate
          accounts that pose safety, fraud, or compliance risk.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          4. Fees &amp; payouts
        </h2>
        <p>
          Service fees, pass-through taxes, and payout timing are disclosed in
          the product and may change with notice where required. You authorize
          Servygo and its payment partners to settle amounts owed to you net of
          fees and chargebacks.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          5. Conduct &amp; safety
        </h2>
        <p>
          You will perform work professionally, follow site safety rules, respect
          customers and their property, and comply with applicable law. Harassment,
          discrimination, or deceptive practices are prohibited.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          6. Disputes &amp; limitation
        </h2>
        <p>
          Disputes should first go through in-app resolution tools. These Terms
          are governed by the laws of the Province of Saskatchewan and the federal
          laws of Canada applicable therein, subject to mandatory consumer
          protections. Certain liability limitations may not apply where
          prohibited by law — final carve-outs belong in counsel-reviewed
          copy.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">7. Changes</h2>
        <p>
          We may update these Terms; material changes will be communicated as
          required by law. Continued use after the effective date constitutes
          acceptance unless you close your account as described in the Privacy
          policy.
        </p>
      </ScrollReveal>
    </>
  );
}
