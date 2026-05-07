"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, UserRound, Users } from "lucide-react";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/lib/auth/auth-provider";
import { personaLabel } from "@/lib/auth/capabilities";

/**
 * Entry point of the onboarding flow. Routes based on persona:
 * - `individual`  → Individual branch (2.B)
 * - `company`     → Organization branch (2.C)
 * - `worker`      → Worker mini-flow (stays on the Phase A placeholder
 *                   below until 2.D pages land)
 *
 * For worker personas we still render the placeholder with a skip
 * escape hatch so invited workers aren't stuck.
 */
export default function OnboardingEntry() {
  const router = useRouter();
  const { user, completeOnboarding } = useAuth();

  // Auto-forward providers to the right branch the moment we know the
  // persona. Workers fall through to the placeholder below.
  useEffect(() => {
    if (!user) return;
    if (user.persona === "individual") {
      router.replace("/onboarding/individual/profile");
    } else if (user.persona === "company") {
      router.replace("/onboarding/organization/business");
    }
  }, [user, router]);

  if (!user) return null;

  // Provider personas should have already been redirected. This UI is
  // for workers (Phase B will replace with the real 2.D wizard).
  if (user.persona !== "worker") {
    return (
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <Eyebrow>Setup · {personaLabel(user.persona)}</Eyebrow>
          <SerifHeading as="h1" className="text-[clamp(2rem,3.5vw,2.75rem)]">
            Redirecting to your{" "}
            <em className="text-gold italic">setup</em>…
          </SerifHeading>
        </header>
        <Card className="flex flex-col gap-3 p-6">
          <p className="text-[13.5px] text-stone">
            One second — we&apos;re routing you to the right wizard for
            your account type.
          </p>
          <div className="flex gap-2">
            <Button asChild size="sm" variant="outline" className="!gap-1.5">
              <Link href="/onboarding/individual/profile">
                <UserRound className="h-4 w-4" /> Individual branch
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="!gap-1.5">
              <Link href="/onboarding/organization/business">
                <Building2 className="h-4 w-4" /> Organization branch
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // --- Worker placeholder (2.D lands later) --------------------------
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <Eyebrow>Welcome · Worker</Eyebrow>
        <SerifHeading as="h1" className="text-[clamp(2rem,3.5vw,2.75rem)]">
          You&apos;re joining{" "}
          <em className="text-gold italic">
            {user.organization?.displayName ?? "your team"}
          </em>
          , {user.firstName}.
        </SerifHeading>
        <p className="max-w-prose text-[14.5px] leading-[1.65] text-stone">
          Your organisation handles your verification documents, so
          there&apos;s no paperwork for you here. Phase B will add a
          short profile + availability wizard. For now, jump straight to
          your dashboard.
        </p>
      </header>

      <Card className="flex flex-col gap-4 p-6">
        <div className="flex items-start gap-3 rounded-xl border border-info/30 bg-info/10 p-4 text-[13px] text-[#0e4f7a]">
          <Users className="mt-0.5 h-4 w-4 flex-none" />
          <div>
            <p className="font-semibold">
              Documents uploaded by your organisation.
            </p>
            <p className="mt-0.5 text-[12.5px] leading-[1.55]">
              Your ID + background check were added by your admin.
              You&apos;ll stay in <strong>Inactive</strong> mode until
              our admin team approves everything.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end">
          <Button
            type="button"
            onClick={() => {
              completeOnboarding();
              router.push("/pending-verification");
            }}
            className="!gap-2"
          >
            Continue
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
