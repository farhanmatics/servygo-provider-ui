import type { Metadata } from "next";
import Link from "next/link";
import { AuthGate } from "@/components/auth/auth-gate";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Logo } from "@/components/brand/logo";
import { PageTransition } from "@/components/system/page-transition";

export const metadata: Metadata = {
  title: {
    default: "Set up your workspace",
    template: "%s · Onboarding · Servygo",
  },
  description:
    "Finish verifying your business, upload credentials, and go live on Servygo.",
  robots: { index: false, follow: false },
};

/**
 * Slim single-column frame used for the post-verification setup wizards.
 * No sidebar, no top bar — just a logo, a "Save & exit" action, and the
 * content column centered under a max width that keeps long forms readable.
 */
export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AuthGate mode="needs-onboarding" />
      <main
        id="main"
        className="relative flex min-h-dvh flex-col bg-cream"
      >
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-sand/60 bg-cream/90 px-6 py-4 backdrop-blur-md sm:px-10">
          <Link href="/" aria-label="Servygo home">
            <Logo tone="forest" />
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-[12px] uppercase tracking-[0.18em] text-stone sm:inline">
              Set up your workspace
            </span>
            <SignOutButton label="Save &amp; exit" />
          </div>
        </header>

        <section className="flex flex-1 justify-center px-6 py-10 sm:px-10">
          <div className="w-full max-w-2xl">
            <PageTransition>{children}</PageTransition>
          </div>
        </section>

        <footer className="border-t border-sand/60 bg-cream/60 px-6 py-4 text-[11.5px] text-stone sm:px-10">
          <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2">
            <span>© {new Date().getFullYear()} Servygo Inc.</span>
            <nav className="flex gap-4" aria-label="Legal">
              <Link href="/legal/terms" className="hover:text-forest">
                Terms
              </Link>
              <Link href="/legal/privacy" className="hover:text-forest">
                Privacy
              </Link>
              <Link href="/help" className="hover:text-forest">
                Help
              </Link>
            </nav>
          </div>
        </footer>
      </main>
    </>
  );
}
