import { RegistrationProvider } from "@/lib/onboarding/registration-provider";
import { WizardShell } from "@/components/onboarding/wizard-shell";

/**
 * Branch layout for the Organization provider onboarding wizard (2.C).
 *
 * Biggest difference from the Individual branch: the org has to upload
 * documents for *itself* (licence, insurance, WSIB, contact ID) **and**
 * for each worker they seed. Everything stays in
 * `activationStatus: pending-verification` until admin signs off.
 */
export default function OrganizationBranchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RegistrationProvider branch="organization">
      <WizardShell
        intro={{
          eyebrow: "Organization provider · Setup",
          title: (
            <>
              Set up your{" "}
              <em className="text-gold italic">company workspace</em>.
            </>
          ),
          description:
            "Six steps. You'll provide documents for the organisation itself and for every worker you seed today. We keep your account (and each worker) in an Inactive state until our admin team reviews every document.",
        }}
      >
        {children}
      </WizardShell>
    </RegistrationProvider>
  );
}
