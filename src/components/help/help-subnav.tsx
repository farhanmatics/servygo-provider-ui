"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const LINKS: { href: string; label: string; match: (p: string) => boolean }[] =
  [
    {
      href: "/help",
      label: "Help",
      match: (p) => p === "/help",
    },
    {
      href: "/help/contact",
      label: "Contact",
      match: (p) => p.startsWith("/help/contact"),
    },
    {
      href: "/about",
      label: "About",
      match: (p) => p.startsWith("/about"),
    },
  ];

export function HelpSubnav() {
  const pathname = usePathname() ?? "";

  return (
    <nav
      aria-label="Help sections"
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
