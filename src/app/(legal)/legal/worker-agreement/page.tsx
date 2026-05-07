import type { Metadata } from "next";
import Link from "next/link";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { LegalEffectiveDate } from "@/components/legal/legal-effective-date";
import { ScrollReveal } from "@/components/system/scroll-reveal";

export const metadata: Metadata = {
  title: "Worker agreement · Servygo",
  description:
    "Relationship between invited field workers and their organization on Servygo (draft).",
};

export default function WorkerAgreementPage() {
  return (
    <>
      <Eyebrow>Legal</Eyebrow>
      <SerifHeading as="h1" className="mt-2 text-[clamp(2rem,3vw,2.75rem)]">
        Worker <em className="text-gold italic">agreement</em>
      </SerifHeading>
      <div className="mt-6">
        <LegalEffectiveDate />
      </div>

      <ScrollReveal as="section" className="mt-10 space-y-4 text-[14px] leading-[1.75] text-stone">
        <h2 className="font-serif text-xl text-forest">1. Parties</h2>
        <p>
          This agreement is between <strong>you</strong> (an invited worker on
          Servygo) and the <strong>company organization</strong> that issued
          your invite. Servygo is a platform provider, not your employer. Your
          wages, tax forms, and day-to-day supervision come from the
          organization unless you are an independent solo provider on a
          separate flow.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          2. Account &amp; duties
        </h2>
        <p>
          You will keep your profile accurate, complete assigned jobs according
          to the organization&apos;s standards, follow Servygo safety and
          evidence policies, and maintain required documents (ID, insurance,
          licences) in good standing.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          3. Devices &amp; data
        </h2>
        <p>
          You consent to reasonable use of location and job-timer features
          while on active assignments, as described in the product settings and{" "}
          <Link
            href="/legal/privacy"
            className="font-semibold text-forest underline decoration-gold/50 underline-offset-2"
          >
            Privacy policy
          </Link>
          . Do not export customer personal data off-platform without
          authorization.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          4. Confidentiality
        </h2>
        <p>
          Customer addresses, access codes, and chat content are confidential.
          Misuse may result in removal from the organization roster and platform
          enforcement.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          5. Term &amp; suspension
        </h2>
        <p>
          Your organization may pause or remove your access. Servygo may
          suspend accounts for trust-and-safety or compliance reasons. Final
          grievance and appeal mechanics belong in counsel-reviewed copy.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          6. Related terms
        </h2>
        <p>
          The{" "}
          <Link
            href="/legal/terms"
            className="font-semibold text-forest underline decoration-gold/50 underline-offset-2"
          >
            Terms of service
          </Link>{" "}
          and Privacy policy also apply to your use of the portal.
        </p>
      </ScrollReveal>
    </>
  );
}
