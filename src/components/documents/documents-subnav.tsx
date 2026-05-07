"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";

const LINKS: {
  href: string;
  label: string;
  match: (p: string) => boolean;
  requires?: "org-docs";
}[] = [
  {
    href: "/documents",
    label: "Overview",
    match: (p) =>
      p === "/documents" ||
      (p.startsWith("/documents/") &&
        !p.startsWith("/documents/new") &&
        !p.startsWith("/documents/workers")),
  },
  {
    href: "/documents/new",
    label: "Upload",
    match: (p) => p.startsWith("/documents/new"),
  },
  {
    href: "/compliance/alerts",
    label: "Expiry alerts",
    match: (p) => p.startsWith("/compliance"),
  },
  {
    href: "/documents/workers",
    label: "Team documents",
    match: (p) => p.startsWith("/documents/workers"),
    requires: "org-docs",
  },
];

export function DocumentsSubnav() {
  const pathname = usePathname() ?? "";
  const { persona } = useAuth();
  const showOrg = persona && can(persona, "documents.manageOrg");

  return (
    <nav
      aria-label="Documents sections"
      className="flex flex-wrap gap-2 border-b border-sand/70 pb-3"
    >
      {LINKS.filter(
        (l) => !l.requires || (l.requires === "org-docs" && showOrg)
      ).map((l) => {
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
