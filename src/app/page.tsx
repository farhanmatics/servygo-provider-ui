"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import { Logo } from "@/components/brand/logo";

/**
 * Root entry. The provider portal doesn't have a marketing homepage inside
 * the app — we route straight to either the dashboard (authed) or login
 * (guest). While the session hydrates we render a calm splash so there's no
 * flash of the wrong destination.
 */
export default function RootPage() {
  const router = useRouter();
  const { status, user } = useAuth();

  useEffect(() => {
    if (status === "loading") return;
    if (status === "guest") {
      router.replace("/login");
      return;
    }
    router.replace(user?.onboardingComplete ? "/dashboard" : "/onboarding");
  }, [status, user, router]);

  return (
    <main
      id="main"
      className="grid min-h-dvh place-items-center bg-cream px-6 text-center"
    >
      <div className="flex flex-col items-center gap-6 motion-safe:animate-[fadeInUp_0.5s_var(--ease-brand)_both]">
        <Logo tone="forest" />
        <p className="text-[13px] uppercase tracking-[0.18em] text-stone">
          Preparing your workspace…
        </p>
      </div>
    </main>
  );
}
