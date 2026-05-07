"use client";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

import { RoleSwitcher } from "@/components/auth/role-switcher";
import { ScenarioLink } from "@/components/navigation/scenario-link";
import { getNavigationForRole } from "@/config/navigation";
import type { PortalRole } from "@/types/portal";

type AppShellProps = {
  role: PortalRole;
  title: string;
  eyebrow: string;
  children: ReactNode;
};

const roleLabel: Record<PortalRole, string> = {
  "provider-company": "Provider Company",
  "provider-individual": "Provider Individual",
  worker: "Worker",
};

export function AppShell({ role, title, eyebrow, children }: AppShellProps) {
  const navItems = getNavigationForRole(role);
  const currentRoleLabel = roleLabel[role];
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDesktopAccountOpen, setIsDesktopAccountOpen] = useState(false);
  const [isMobileAccountOpen, setIsMobileAccountOpen] = useState(false);
  const desktopAccountRef = useRef<HTMLDivElement | null>(null);
  const mobileAccountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;

      if (
        isDesktopAccountOpen &&
        desktopAccountRef.current &&
        !desktopAccountRef.current.contains(target)
      ) {
        setIsDesktopAccountOpen(false);
      }

      if (
        isMobileAccountOpen &&
        mobileAccountRef.current &&
        !mobileAccountRef.current.contains(target)
      ) {
        setIsMobileAccountOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        setIsDesktopAccountOpen(false);
        setIsMobileAccountOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isDesktopAccountOpen, isMobileAccountOpen]);

  function closeAllPanels() {
    setIsMobileMenuOpen(false);
    setIsDesktopAccountOpen(false);
    setIsMobileAccountOpen(false);
  }

  const sidebarContent = (
    <>
      <div className="flex items-center gap-4">
        <div className="relative h-14 w-14 overflow-hidden rounded-[18px] border border-[rgba(253,250,242,0.08)] bg-[rgba(253,250,242,0.03)] shadow-[0_10px_24px_rgba(0,0,0,0.18)] sm:h-16 sm:w-16 sm:rounded-[20px]">
          <Image
            src="/logos/sidebar-mark.png"
            alt="Servygo mark"
            fill
            sizes="(max-width: 640px) 56px, 64px"
            className="object-cover"
            priority
          />
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--spring)]">
            Servygo
          </p>
          <p className="mt-1 text-sm text-[rgba(253,250,242,0.76)]">
            Provider portal
          </p>
        </div>
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--spring)]">
        Servygo Provider
      </p>
      <h1 className="mt-3 font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--cream)] sm:text-4xl">
        {roleLabel[role]}
      </h1>
      <p className="mt-3 text-sm leading-6 text-[rgba(253,250,242,0.72)]">
        Domain-first mock foundation with role-aware navigation and replaceable service adapters.
      </p>

      <nav className="mt-8 grid gap-2">
        {navItems.map((item) => (
          <ScenarioLink
            key={item.href}
            href={item.href}
            onClick={closeAllPanels}
            className="flex items-center justify-center rounded-full border border-[rgba(253,250,242,0.12)] px-4 py-3 text-center text-sm transition hover:border-[rgba(253,250,242,0.28)] hover:bg-[rgba(253,250,242,0.05)] lg:justify-start lg:text-left"
          >
            {item.label}
          </ScenarioLink>
        ))}
      </nav>
    </>
  );

  return (
    <div className="min-h-screen bg-[var(--cream)] text-[var(--body)]">
      <div className="mx-auto max-w-[1440px] px-3 py-3 sm:px-4 sm:py-4 lg:px-6">
        <div className="relative z-40 mb-4 lg:hidden" ref={mobileAccountRef}>
          <div className="rounded-[24px] bg-[var(--ink)] px-4 py-4 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="inline-flex items-center gap-3 rounded-full border border-[rgba(253,250,242,0.14)] px-4 py-2 text-sm font-semibold text-[var(--cream)] transition hover:bg-[rgba(253,250,242,0.06)]"
              >
                <span className="flex flex-col gap-[3px]">
                  <span className="block h-[2px] w-4 rounded-full bg-current" />
                  <span className="block h-[2px] w-4 rounded-full bg-current" />
                  <span className="block h-[2px] w-4 rounded-full bg-current" />
                </span>
                Menu
              </button>

              <div className="min-w-0 flex-1 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
                  {eyebrow}
                </p>
                <p className="mt-1 truncate font-[family-name:var(--font-heading)] text-2xl leading-none">
                  {title}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsMobileAccountOpen((open) => !open)}
                className="inline-flex items-center rounded-full border border-[rgba(253,250,242,0.14)] px-4 py-2 text-sm font-semibold text-[var(--cream)] transition hover:bg-[rgba(253,250,242,0.06)]"
              >
                Account
              </button>
            </div>
          </div>

          {isMobileAccountOpen ? (
            <div className="absolute right-0 top-[calc(100%+12px)] z-[80] w-full max-w-[320px] rounded-[24px] border border-[var(--linen)] bg-white p-4 text-[var(--body)] shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
                Signed in as
              </p>
              <p className="mt-2 text-sm font-semibold text-[var(--forest)]">
                {currentRoleLabel}
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                Demo role control lives here on mobile so the shell stays focused on content.
              </p>
              <div className="mt-4">
                <RoleSwitcher role={role} onRoleChange={closeAllPanels} />
              </div>
              <div className="mt-4 grid gap-2">
                <ScenarioLink
                  href={`/${role}/settings`}
                  onClick={closeAllPanels}
                  className="inline-flex items-center justify-center rounded-full border border-[var(--linen)] bg-[var(--warm)] px-4 py-3 text-sm font-semibold text-[var(--forest)] transition hover:border-[var(--leaf)]"
                >
                  Account settings
                </ScenarioLink>
                <Link
                  href="/"
                  onClick={closeAllPanels}
                  className="inline-flex items-center justify-center rounded-full bg-[var(--gold)] px-4 py-3 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--gilt)]"
                >
                  Log out
                </Link>
              </div>
            </div>
          ) : null}
        </div>

        <div className="grid min-h-screen gap-4 sm:gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="hidden rounded-[28px] bg-[var(--ink)] px-4 py-5 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)] sm:rounded-[32px] sm:px-5 sm:py-6 lg:block">
            {sidebarContent}
          </aside>

          {isMobileMenuOpen ? (
            <div className="fixed inset-0 z-[70] lg:hidden">
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setIsMobileMenuOpen(false)}
                className="absolute inset-0 bg-[rgba(12,21,9,0.42)]"
              />
              <aside className="relative z-10 h-full w-[min(88vw,340px)] overflow-y-auto rounded-r-[28px] bg-[var(--ink)] px-4 py-5 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.3)] sm:px-5 sm:py-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
                    Navigation
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="rounded-full border border-[rgba(253,250,242,0.14)] px-4 py-2 text-sm font-semibold text-[var(--cream)] transition hover:bg-[rgba(253,250,242,0.06)]"
                  >
                    Close
                  </button>
                </div>
                <div className="mt-5">{sidebarContent}</div>
              </aside>
            </div>
          ) : null}

          <main className="relative isolate overflow-visible rounded-[28px] bg-white px-4 py-5 shadow-[0_24px_72px_rgba(12,21,9,0.08)] sm:rounded-[32px] sm:px-5 sm:py-6 lg:px-8">
          <p className="hidden text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)] lg:block">
            {eyebrow}
          </p>
          <header className="relative z-30 hidden border-b border-[var(--linen)] pb-5 sm:pb-6 lg:mt-3 lg:flex lg:flex-col lg:gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div className="min-w-0">
              <h2 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)] sm:text-4xl lg:text-5xl">
                {title}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--stone)]">
                Signed-in provider experience with role-aware navigation.
              </p>
            </div>
            <div className="hidden w-full flex-col gap-3 lg:flex xl:w-auto xl:items-end">
              <RoleSwitcher role={role} onRoleChange={closeAllPanels} />
              <div className="relative xl:min-w-[260px]" ref={desktopAccountRef}>
                <button
                  type="button"
                  onClick={() => setIsDesktopAccountOpen((open) => !open)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[22px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-3 text-sm font-semibold text-[var(--forest)] transition hover:border-[var(--leaf)]"
                >
                  <span className="flex min-w-0 flex-col text-left">
                    <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--mid)]">
                      Account
                    </span>
                    <span className="mt-1 truncate text-sm text-[var(--forest)]">
                      {currentRoleLabel}
                    </span>
                  </span>
                  <span className="text-xs text-[var(--mid)]">
                    {isDesktopAccountOpen ? "Close" : "Open"}
                  </span>
                </button>

                {isDesktopAccountOpen ? (
                  <div className="absolute right-0 top-[calc(100%+12px)] z-[90] min-w-[280px] rounded-[22px] border border-[var(--linen)] bg-white p-3 shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
                  <div className="px-2 py-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
                      Signed in as
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[var(--forest)]">
                      {currentRoleLabel}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-[var(--stone)]">
                      Mock authenticated shell with role-aware navigation and replaceable auth seams.
                    </p>
                  </div>
                  <div className="mt-2 grid gap-2">
                    <ScenarioLink
                      href={`/${role}/settings`}
                      onClick={closeAllPanels}
                      className="inline-flex items-center justify-center rounded-full border border-[var(--linen)] bg-[var(--warm)] px-4 py-3 text-sm font-semibold text-[var(--forest)] transition hover:border-[var(--leaf)]"
                    >
                      Account settings
                    </ScenarioLink>
                    <Link
                      href="/"
                      onClick={closeAllPanels}
                      className="inline-flex items-center justify-center rounded-full bg-[var(--gold)] px-4 py-3 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--gilt)]"
                    >
                      Log out
                    </Link>
                  </div>
                  </div>
                ) : null}
              </div>
            </div>
          </header>
          <div className="mt-2 lg:mt-6">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
