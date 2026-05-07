import Link from "next/link";

import { AccountSetupPanel } from "@/components/auth/account-setup-panel";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterEntry } from "@/components/auth/register-entry";
import { getAccountSetupSnapshot } from "@/lib/api/mock/auth-service";

export default async function RegisterPage() {
  const snapshot = await getAccountSetupSnapshot();

  return (
    <AuthShell
      eyebrow="Shared registration entry"
      title="Create the account, then choose the role-specific onboarding path."
      summary="Registration should behave like the real app: shared account setup first, then role-aware onboarding. In mock mode, the selector also makes each branch easy to inspect."
      aside={
        <div className="rounded-[22px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
            Privacy stance
          </p>
          <p className="mt-3 text-sm leading-6 text-[var(--stone)]">
            Shared account setup stays PIPEDA-compliant now, while keeping the
            structure ready for lawful-basis and expanded rights handling later.
          </p>
        </div>
      }
    >
      <AccountSetupPanel snapshot={snapshot} />
      <div className="mt-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
          Role-aware registration
        </p>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--stone)]">
          After the shared account layer, role selection determines which
          onboarding flow begins. That behavior is real product logic, even
          though the data is still mock-driven for demo use.
        </p>
      </div>
      <RegisterEntry />
      <div className="mt-8 flex flex-wrap gap-3 text-sm text-[var(--mid)]">
        <Link href="/" className="font-semibold">
          Already have an account? Sign in
        </Link>
        <Link href="/auth/verify" className="font-semibold">
          Verification help
        </Link>
      </div>
    </AuthShell>
  );
}
