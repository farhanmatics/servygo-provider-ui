import type { Metadata } from "next";
import { AuthGate } from "@/components/auth/auth-gate";
import { Sidebar } from "@/components/app/sidebar";
import { TopBar } from "@/components/app/top-bar";
import { MobileBottomNav } from "@/components/app/mobile-bottom-nav";
import { SafetyAlertButton } from "@/components/app/safety-alert-button";
import { AppFooter } from "@/components/app/footer";
import { ActivationBanner } from "@/components/app/activation-banner";
import { ComplianceSuspensionBanner } from "@/components/app/compliance-suspension-banner";
import { PageTransition } from "@/components/system/page-transition";

export const metadata: Metadata = {
  title: {
    default: "Workspace",
    template: "%s · Servygo",
  },
  description:
    "Your Servygo provider workspace — jobs, schedule, earnings, and team in one place.",
  robots: { index: false, follow: false },
};

/**
 * Authenticated portal shell — sidebar + top bar on desktop, mobile bottom
 * nav and a floating safety-alert button everywhere else. Every page inside
 * (app) inherits the same rhythm so navigation feels predictable.
 */
export default function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AuthGate mode="needs-app" />
      <div className="flex min-h-dvh bg-cream">
        <Sidebar />
        <div className="flex min-h-dvh flex-1 flex-col">
          <TopBar />
          <ActivationBanner />
          <ComplianceSuspensionBanner />
          <main
            id="main"
            className="flex-1 pb-[calc(7rem+env(safe-area-inset-bottom))] lg:pb-0"
          >
            <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
              <PageTransition>{children}</PageTransition>
            </div>
          </main>
          <AppFooter />
        </div>
      </div>
      <MobileBottomNav />
      <SafetyAlertButton />
    </>
  );
}
