/** Shown atop legal pages — swap for real publish dates before launch. */
export const LEGAL_EFFECTIVE_ISO = "2026-04-01";

export function LegalEffectiveDate() {
  const formatted = new Date(LEGAL_EFFECTIVE_ISO).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return (
    <p className="rounded-lg border border-sand/80 bg-warm/50 px-4 py-3 text-[13px] leading-relaxed text-stone">
      <strong className="text-forest">Effective date:</strong> {formatted}.
      This is <strong>draft provider-portal copy</strong> for product and
      compliance review — not individualized legal advice. Counsel should
      replace or amend sections before production launch.
    </p>
  );
}
