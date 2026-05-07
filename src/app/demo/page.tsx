import Link from "next/link";

import { DemoHandoffBoard } from "@/components/auth/demo-handoff-board";
import { AuthShell } from "@/components/auth/auth-shell";
import { DemoRoleGrid } from "@/components/auth/demo-role-grid";
import { getDemoHandoffSnapshot } from "@/lib/api/mock/auth-service";

export default async function DemoPage() {
  const snapshot = await getDemoHandoffSnapshot();

  return (
    <AuthShell
      eyebrow="Separate demo access"
      title="Demo personas stay available, but outside the real auth flow."
      summary="This route preserves fast product walkthroughs and seeded role shortcuts without making the production entry system feel like a role switcher."
      aside={
        <div className="rounded-[22px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
            Why separate demo?
          </p>
          <p className="mt-3 text-sm leading-6 text-[var(--stone)]">
            Real users should think in terms of sign-in and onboarding. Demo
            reviewers can still jump directly into the app here.
          </p>
        </div>
      }
    >
      <DemoHandoffBoard snapshot={snapshot} />
      <div className="mt-8">
        <DemoRoleGrid personas={snapshot.personas} />
      </div>
      <div className="mt-8 flex flex-wrap gap-3 text-sm text-[var(--mid)]">
        <Link href="/auth" className="font-semibold">
          Return to auth entry
        </Link>
        <Link href="/auth/register" className="font-semibold">
          Explore registration entry
        </Link>
      </div>
    </AuthShell>
  );
}
