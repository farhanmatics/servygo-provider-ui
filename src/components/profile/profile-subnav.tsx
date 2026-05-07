"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const LINKS: { href: string; label: string; match: (p: string) => boolean }[] =
  [
    {
      href: "/profile",
      label: "Overview",
      match: (p) => p === "/profile",
    },
    {
      href: "/profile/edit",
      label: "Edit profile",
      match: (p) => p.startsWith("/profile/edit"),
    },
    {
      href: "/profile/coverage",
      label: "Coverage",
      match: (p) => p.startsWith("/profile/coverage"),
    },
  ];

export function ProfileSubnav() {
  const pathname = usePathname() ?? "";

  return (
    <nav
      aria-label="Profile sections"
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
