"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { Logo } from "@/components/brand/logo";
import { useAuth } from "@/lib/auth/auth-provider";
import { personaLabel } from "@/lib/auth/capabilities";
import {
  unreadMessageCount,
  unreadNotificationCount,
} from "@/lib/mock";
import { navForPersona, type NavItem } from "./sidebar-nav";

/**
 * Role-aware left rail. Desktop only (≥lg). The mobile counterpart is
 * `MobileBottomNav`. The full nav catalogue lives in `sidebar-nav.ts` — this
 * component renders it.
 */
export function Sidebar() {
  const pathname = usePathname() ?? "/";
  const { persona, user } = useAuth();

  if (!persona) return null;

  const sections = navForPersona(persona);

  const badgeFor = (item: NavItem) => {
    switch (item.badgeKey) {
      case "messages":
        return unreadMessageCount(persona, user?.id);
      case "notifications":
        return unreadNotificationCount();
      case "offers":
        return 1;
      default:
        return 0;
    }
  };

  const renderItem = (item: NavItem) => {
    const active = item.match
      ? item.match(pathname)
      : pathname === item.href;
    const Icon = item.icon;
    const badge = badgeFor(item);
    return (
      <Link
        key={item.id}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group flex items-center gap-3 rounded-md px-3 py-2.5 text-[14px] transition-colors",
          active
            ? "bg-mint/60 text-forest"
            : "text-body hover:bg-warm/70 hover:text-forest"
        )}
      >
        <Icon
          className={cn(
            "h-[18px] w-[18px] shrink-0",
            active ? "text-mid" : "text-stone group-hover:text-mid"
          )}
        />
        <span className="font-medium">{item.label}</span>
        {badge > 0 ? (
          <span
            aria-label={`${badge} unread`}
            className="ms-auto inline-grid h-5 min-w-[20px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-ink"
          >
            {badge}
          </span>
        ) : active ? (
          <span
            className="ms-auto h-1.5 w-1.5 rounded-full bg-gold"
            aria-hidden
          />
        ) : null}
      </Link>
    );
  };

  return (
    <aside className="sticky top-0 hidden h-dvh w-[260px] shrink-0 flex-col border-r border-sand/60 bg-cream px-4 py-6 lg:flex">
      <Link href="/dashboard" className="px-2 py-1" aria-label="Servygo home">
        <Logo tone="forest" />
      </Link>

      {user && (
        <div className="mt-6 rounded-xl border border-sand/70 bg-warm/50 p-3">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-stone">
            Signed in as
          </p>
          <p className="mt-1 truncate font-serif text-[16px] text-forest">
            {user.firstName} {user.lastName}
          </p>
          <p className="text-[11.5px] text-mid">
            {personaLabel(user.persona)}
            {user.organization ? ` · ${user.organization.displayName}` : ""}
          </p>
        </div>
      )}

      <nav
        aria-label="Primary"
        className="mt-6 flex flex-col gap-6 overflow-y-auto"
      >
        {sections.map((section) => (
          <div key={section.id} className="flex flex-col gap-1">
            {section.label && (
              <p className="px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-stone">
                {section.label}
              </p>
            )}
            {section.items.map(renderItem)}
          </div>
        ))}
      </nav>
    </aside>
  );
}
