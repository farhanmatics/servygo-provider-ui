import Link from "next/link";

export function AppFooter() {
  return (
    <footer className="border-t border-sand/60 bg-cream/60 px-6 py-6 text-[12px] text-stone sm:px-8 lg:px-10">
      <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-3">
        <p>© {new Date().getFullYear()} Servygo Inc. · Saskatoon, SK</p>
        <nav aria-label="Legal" className="flex flex-wrap gap-4">
          <Link href="/legal/terms" className="hover:text-forest">
            Terms
          </Link>
          <Link href="/legal/privacy" className="hover:text-forest">
            Privacy
          </Link>
          <Link href="/legal/cookies" className="hover:text-forest">
            Cookies
          </Link>
          <Link href="/help" className="hover:text-forest">
            Help
          </Link>
          <Link href="/help/contact" className="hover:text-forest">
            Contact
          </Link>
        </nav>
      </div>
    </footer>
  );
}
