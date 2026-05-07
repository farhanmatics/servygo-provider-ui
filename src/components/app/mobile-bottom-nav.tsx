"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { useAuth } from "@/lib/auth/auth-provider";
import { mobileNavForPersona } from "./sidebar-nav";

/**
 * Mobile-only bottom nav (5 slots). Surfaces the most-used destinations for
 * the current persona. Sidebar remains the canonical catalogue on desktop.
 */
export function MobileBottomNav() {
  const pathname = usePathname() ?? "/";
  const { persona } = useAuth();

  if (!persona) return null;
  const items = mobileNavForPersona(persona);

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-sand/70 bg-cream/95 backdrop-blur-md lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="grid grid-cols-5">
        {items.map((item) => {
          const active = item.match
            ? item.match(pathname)
            : pathname === item.href;
          const Icon = item.icon;
          return (
            <li key={item.id}>
              <Link
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  active ? "text-forest" : "text-stone"
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon
                  className={cn(
                    "h-[22px] w-[22px]",
                    active ? "text-mid" : "text-stone"
                  )}
                />
                <span>{item.label}</span>
                {active && (
                  <span
                    className="mt-0.5 h-1 w-1 rounded-full bg-gold"
                    aria-hidden
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
