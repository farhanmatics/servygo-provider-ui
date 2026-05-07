import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AuthGate } from "@/components/auth/auth-gate";
import { Logo } from "@/components/brand/logo";
import { PageTransition } from "@/components/system/page-transition";

export const metadata: Metadata = {
  title: {
    default: "Sign in",
    template: "%s · Servygo providers",
  },
  description:
    "Sign in, register, or recover access to your Servygo provider workspace.",
  robots: { index: false, follow: false },
};

/**
 * Split-screen layout shared by login, register, OTP, reset, invite.
 * Left: form column. Right: editorial cover with a soft gold halo.
 * On mobile the cover drops out and we keep a slim logo strip up top.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AuthGate mode="guest-only" />
      <main
        id="main"
        className="relative grid min-h-dvh grid-cols-1 bg-cream lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]"
      >
        {/* Form column */}
        <section className="flex min-h-dvh flex-col px-6 py-8 sm:px-10 lg:px-16 lg:py-12">
          <div className="flex items-center justify-between">
            <Link
              href="/login"
              aria-label="Servygo home"
              className="inline-flex"
            >
              <Logo tone="forest" />
            </Link>
            <Link
              href="/help"
              className="text-[12.5px] font-medium text-stone transition-colors hover:text-forest"
            >
              Need help?
            </Link>
          </div>

          <div className="flex flex-1 items-center justify-center py-10">
            <div className="w-full max-w-[440px]">
              <PageTransition>{children}</PageTransition>
            </div>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 text-[11.5px] text-stone">
            <span>© {new Date().getFullYear()} Servygo Inc.</span>
            <nav className="flex gap-4" aria-label="Legal">
              <Link href="/legal/terms" className="hover:text-forest">
                Terms
              </Link>
              <Link href="/legal/privacy" className="hover:text-forest">
                Privacy
              </Link>
              <Link href="/legal/cookies" className="hover:text-forest">
                Cookies
              </Link>
            </nav>
          </footer>
        </section>

        {/* Cover column */}
        <aside
          data-on-dark
          className="relative hidden overflow-hidden lg:block"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-forest via-[#1e3411] to-[#0f1f0a]" />
          <div
            aria-hidden
            className="absolute -left-24 top-1/4 h-[420px] w-[420px] rounded-full bg-gold/25 blur-[120px] motion-safe:animate-[breathe_9s_ease-in-out_infinite]"
          />
          <div
            aria-hidden
            className="absolute right-[-80px] bottom-[-80px] h-[360px] w-[360px] rounded-full bg-leaf/25 blur-[120px] motion-safe:animate-[breathe_11s_ease-in-out_infinite]"
          />
          <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-14">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-cream/70">
                Servygo for providers
              </p>
              <h2 className="mt-4 font-serif text-[clamp(2rem,3vw,2.75rem)] leading-[1.1] !text-white">
                Run your crew. <em className="text-gold italic">Win the day.</em>
              </h2>
              <p className="mt-4 max-w-md text-[14px] leading-[1.65] text-cream/80">
                A calm workspace built for independent pros, company admins and
                field crews. Bids, schedules, earnings — organised, in motion,
                always yours.
              </p>
            </div>

            <figure className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-white/20 bg-white/10 backdrop-blur-md shadow-xl shadow-black/20">
              {/* Decorative only; a real photograph can be dropped in later. */}
              <Image
                src="/logos/lg/1.png"
                alt=""
                fill
                sizes="(min-width: 1024px) 40vw, 0"
                className="object-contain p-6"
                priority={false}
              />
            </figure>
          </div>
        </aside>
      </main>
    </>
  );
}
