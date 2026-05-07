"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";

type Mode =
  /** /(auth) — boot signed-in users into the app or onboarding. */
  | "guest-only"
  /** /(onboarding) — authed but not yet onboarded. */
  | "needs-onboarding"
  /** /(app) — authed AND onboarding complete. */
  | "needs-app"
  /**
   * Waiting-room route: users who submitted onboarding but haven't
   * been approved yet. Fully-active users get bounced to the dashboard;
   * not-yet-onboarded users get bounced back into the wizard.
   */
  | "needs-pending"
  /**
   * Canonical `/pending-verification` shell (plan §15.6): onboarded users who
   * are not yet active; suspended users go to `/suspended`.
   */
  | "needs-pending-verification";

/**
 * Client-side route guard. We don't use middleware because the demo session
 * lives in localStorage (no cookies, no backend yet). The `mode` decides what
 * each route group requires; AuthGate redirects to the right stop-gap page.
 */
export function AuthGate({ mode }: { mode: Mode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { status, user } = useAuth();

  useEffect(() => {
    if (status === "loading") return;

    if (mode === "guest-only" && status === "authenticated") {
      router.replace(
        user?.onboardingComplete ? "/dashboard" : "/onboarding"
      );
      return;
    }

    if (mode === "needs-onboarding") {
      if (status === "guest") {
        router.replace("/login");
        return;
      }
      // Waiting room: canonical `/pending-verification` or legacy
      // `/onboarding/pending` (same UI).
      if (
        user?.onboardingComplete &&
        !pathname?.startsWith("/onboarding/pending") &&
        !pathname?.startsWith("/pending-verification")
      ) {
        router.replace(
          user?.activationStatus === "active"
            ? "/dashboard"
            : "/pending-verification"
        );
      }
      return;
    }

    if (mode === "needs-app") {
      if (status === "guest") {
        router.replace("/login");
        return;
      }
      if (!user?.onboardingComplete) {
        router.replace("/onboarding");
      }
      return;
    }

    if (mode === "needs-pending") {
      if (status === "guest") {
        router.replace("/login");
        return;
      }
      if (!user?.onboardingComplete) {
        router.replace("/onboarding");
        return;
      }
      if (user?.activationStatus === "active") {
        router.replace("/dashboard");
      }
    }

    if (mode === "needs-pending-verification") {
      if (status === "guest") {
        router.replace("/login");
        return;
      }
      if (!user?.onboardingComplete) {
        router.replace("/onboarding");
        return;
      }
      if (user?.activationStatus === "active") {
        router.replace("/dashboard");
        return;
      }
      if (user?.activationStatus === "suspended") {
        router.replace("/suspended");
      }
    }
  }, [mode, status, user, router, pathname]);

  return null;
}
