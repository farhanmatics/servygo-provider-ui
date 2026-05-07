"use client";

import Link from "next/link";
import { Bell, Search } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useAuth } from "@/lib/auth/auth-provider";
import { personaLabel } from "@/lib/auth/capabilities";
import { unreadNotificationCount } from "@/lib/mock";
import { OfflineSyncBadge } from "./offline-sync-badge";
import { ProfileMenu } from "./profile-menu";
import { ShiftToggle } from "./shift-toggle";

/**
 * Sticky top bar: persona chip, quick search, shift toggle, notifications,
 * profile menu. Collapses gracefully on mobile — search is still a full-width
 * field, the persona chip hides below `sm`.
 */
export function TopBar() {
  const { user, persona } = useAuth();
  const unread = unreadNotificationCount();

  return (
    <header className="sticky top-0 z-30 flex h-[70px] items-center gap-3 border-b border-sand/60 bg-cream/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Persona / org chip (desktop) */}
      {user && (
        <span
          className={cn(
            "hidden items-center gap-2 rounded-pill border border-sand bg-warm px-3 py-1.5 text-[12.5px] text-forest sm:inline-flex"
          )}
        >
          <span className="font-semibold">
            {personaLabel(user.persona)}
          </span>
          {user.organization && (
            <>
              <span className="text-stone">·</span>
              <span className="text-stone">
                {user.organization.displayName}
              </span>
            </>
          )}
        </span>
      )}

      {/* Search */}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="relative flex-1 max-w-xl"
        role="search"
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
        <input
          type="search"
          placeholder={
            persona === "worker"
              ? "Search jobs, teammates…"
              : persona === "company"
              ? "Search jobs, team members, customers…"
              : "Search jobs, customers, documents…"
          }
          aria-label="Search Servygo"
          className={cn(
            "h-11 w-full rounded-pill border border-sand bg-cream/80 pl-9 pr-4 text-[14px] text-forest placeholder:text-stone/70",
            "transition-colors hover:border-stone/70 focus:border-gold focus:outline-none focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2"
          )}
        />
      </form>

      <OfflineSyncBadge />

      <ShiftToggle className="hidden md:inline-flex" />

      <Link
        href="/notifications"
        aria-label="Notifications"
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-sand bg-cream text-forest transition-colors hover:border-mid"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span
            aria-label={`${unread} unread`}
            className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-ink"
          >
            {unread}
          </span>
        )}
      </Link>

      <ProfileMenu />
    </header>
  );
}
