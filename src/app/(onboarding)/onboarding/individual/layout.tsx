import { RegistrationProvider } from "@/lib/onboarding/registration-provider";
import { WizardShell } from "@/components/onboarding/wizard-shell";

/**
 * Branch layout for the Individual provider onboarding wizard (2.B).
 *
 * Wraps every step in a shared `RegistrationProvider` keyed to the
 * `individual` branch and renders the wizard chrome. Child pages only
 * have to provide their step body.
 */
export default function IndividualBranchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RegistrationProvider branch="individual">
      <WizardShell
        intro={{
          eyebrow: "Individual provider · Setup",
          title: (
            <>
              Build your <em className="text-gold italic">service profile</em>.
            </>
          ),
          description:
            "Six short steps. Everything saves as you go, so you can step away and pick up from any device. We send your submission to our admin team the moment you hit Submit — you'll stay in a read-only Inactive state until they approve your documents.",
        }}
      >
        {children}
      </WizardShell>
    </RegistrationProvider>
  );
}
