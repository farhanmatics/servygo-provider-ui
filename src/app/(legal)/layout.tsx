import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export const metadata: Metadata = {
  title: {
    default: "Legal",
    template: "%s · Servygo legal",
  },
  description:
    "Draft terms, privacy, cookie, and worker-agreement policies for the Servygo provider portal.",
};

/**
 * Plain, logged-out-friendly frame for legal pages. No auth gating — these
 * are reachable before sign-in (linked from the auth screens).
 */
export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main
      id="main"
      className="flex min-h-dvh flex-col bg-cream"
    >
      <header className="flex items-center justify-between border-b border-sand/60 px-6 py-4 sm:px-10">
        <Link href="/" aria-label="Servygo home">
          <Logo tone="forest" />
        </Link>
        <nav
          className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-stone"
          aria-label="Legal"
        >
          <Link href="/legal/terms" className="hover:text-forest">
            Terms
          </Link>
          <Link href="/legal/privacy" className="hover:text-forest">
            Privacy
          </Link>
          <Link href="/legal/cookies" className="hover:text-forest">
            Cookies
          </Link>
          <Link href="/legal/worker-agreement" className="hover:text-forest">
            Workers
          </Link>
        </nav>
      </header>
      <section className="flex flex-1 justify-center px-6 py-10 sm:px-10">
        <article className="prose prose-sm w-full max-w-3xl text-body">
          {children}
        </article>
      </section>
      <footer className="border-t border-sand/60 px-6 py-4 text-[11.5px] text-stone sm:px-10">
        © {new Date().getFullYear()} Servygo Inc.
      </footer>
    </main>
  );
}
