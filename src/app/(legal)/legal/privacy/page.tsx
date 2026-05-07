import type { Metadata } from "next";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { LegalEffectiveDate } from "@/components/legal/legal-effective-date";
import { ScrollReveal } from "@/components/system/scroll-reveal";

export const metadata: Metadata = {
  title: "Privacy policy · Servygo",
  description:
    "How Servygo collects, uses, and discloses personal information for providers (draft).",
};

export default function PrivacyPage() {
  return (
    <>
      <Eyebrow>Legal</Eyebrow>
      <SerifHeading as="h1" className="mt-2 text-[clamp(2rem,3vw,2.75rem)]">
        Privacy <em className="text-gold italic">policy</em>
      </SerifHeading>
      <div className="mt-6">
        <LegalEffectiveDate />
      </div>

      <ScrollReveal as="section" className="mt-10 space-y-4 text-[14px] leading-[1.75] text-stone">
        <h2 className="font-serif text-xl text-forest">1. Who we are</h2>
        <p>
          Servygo Inc. (&quot;Servygo&quot;, &quot;we&quot;, &quot;us&quot;)
          operates a marketplace that connects customers with independent
          providers and company teams. This policy describes how we handle
          personal information in the <strong>provider portal</strong> and
          related services in Canada.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          2. What we collect
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Account &amp; profile</strong> — name, email, phone,
            pronouns, photo, service categories, and coverage areas you choose to
            publish.
          </li>
          <li>
            <strong>Verification &amp; compliance</strong> — government ID,
            licences, insurance certificates, criminal record checks, and
            metadata needed to confirm authenticity and expiry.
          </li>
          <li>
            <strong>Operational</strong> — job assignments, messages, schedule
            data, payout and tax identifiers (where required), device/browser
            signals, and security logs.
          </li>
          <li>
            <strong>Support</strong> — content you send when contacting us,
            including optional attachments.
          </li>
        </ul>

        <h2 className="mt-8 font-serif text-xl text-forest">
          3. Why we use it
        </h2>
        <p>
          We process personal information to create and secure your account,
          verify eligibility, facilitate bookings and payments, comply with law,
          prevent fraud and abuse, improve the product (where consent allows),
          and communicate with you about the service.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          4. Legal bases &amp; consent
        </h2>
        <p>
          Where PIPEDA and provincial privacy laws apply, we rely on consent,
          contractual necessity, legitimate interests (balanced against your
          rights), and legal obligation as appropriate. You may withdraw
          marketing consent anytime; withdrawing consent for essential processing
          may limit your ability to use the platform.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          5. Sharing &amp; processors
        </h2>
        <p>
          We share information with customers as needed to perform a booking
          (e.g. name, photo, ETA), with payment and banking partners to pay you,
          with identity and compliance vendors to verify documents, and with
          professional advisers when required. We do <strong>not</strong> sell
          your personal information.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          6. Retention
        </h2>
        <p>
          We keep information only as long as needed for the purposes above,
          including dispute resolution, audit, and legal retention periods.
          Verification documents may be retained longer where law or safety
          obligations require.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          7. Your rights
        </h2>
        <p>
          Subject to exceptions, you may request access to, correction of, or
          deletion of your personal information, and may file a complaint with
          the Office of the Privacy Commissioner of Canada or your provincial
          commissioner where applicable. Use the contact below to reach our
          privacy team.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">
          8. International transfers
        </h2>
        <p>
          If we use subprocessors outside Canada, we implement appropriate
          safeguards (e.g. contractual clauses) and document them in our vendor
          assessments.
        </p>

        <h2 className="mt-8 font-serif text-xl text-forest">9. Contact</h2>
        <p>
          Privacy questions:{" "}
          <a
            href="mailto:privacy@servygo.ca"
            className="font-semibold text-forest underline decoration-gold/50 underline-offset-2"
          >
            privacy@servygo.ca
          </a>
          . General support:{" "}
          <a
            href="mailto:support@servygo.ca"
            className="font-semibold text-forest underline decoration-gold/50 underline-offset-2"
          >
            support@servygo.ca
          </a>
          .
        </p>
      </ScrollReveal>
    </>
  );
}
