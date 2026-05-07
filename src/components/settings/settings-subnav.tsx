"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const LINKS: { href: string; label: string; match: (p: string) => boolean }[] =
  [
    {
      href: "/settings",
      label: "General",
      match: (p) => p === "/settings",
    },
    {
      href: "/settings/security",
      label: "Security",
      match: (p) => p.startsWith("/settings/security"),
    },
    {
      href: "/settings/privacy",
      label: "Privacy",
      match: (p) => p.startsWith("/settings/privacy"),
    },
    {
      href: "/settings/location-tracking",
      label: "Location",
      match: (p) => p.startsWith("/settings/location-tracking"),
    },
    {
      href: "/settings/notifications",
      label: "Notifications",
      match: (p) => p.startsWith("/settings/notifications"),
    },
    {
      href: "/settings/delete-account",
      label: "Delete account",
      match: (p) => p.startsWith("/settings/delete-account"),
    },
  ];

export function SettingsSubnav() {
  const pathname = usePathname() ?? "";

  return (
    <nav
      aria-label="Settings sections"
      className="flex flex-wrap gap-2 border-b border-sand/70 pb-3"
    >
      {LINKS.map((l) => {
        const active = l.match(pathname);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-[13px] font-semibold transition-colors",
              active
                ? "bg-forest text-cream"
                : "bg-warm/60 text-forest hover:bg-warm"
            )}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
