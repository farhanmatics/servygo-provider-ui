import type { LucideIcon } from "lucide-react";
import {
  Bell,
  Briefcase,
  CalendarClock,
  FileBadge,
  LayoutDashboard,
  LifeBuoy,
  MessageSquareText,
  Search,
  Settings,
  Star,
  UsersRound,
  Wallet,
} from "lucide-react";
import type { ProviderPersona } from "@/lib/auth/types";
import { can, type Capability } from "@/lib/auth/capabilities";

export type NavItem = {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  /** Capability required to see this item at all. */
  requires?: Capability;
  /** Route prefix that should light the item up. */
  match?: (pathname: string) => boolean;
  /** Optional badge number — consumer hydrates at render time. */
  badgeKey?: "messages" | "notifications" | "bids" | "offers";
};

export type NavSection = {
  id: string;
  label?: string;
  items: NavItem[];
};

/**
 * Full catalogue of every sidebar entry the provider portal supports.
 * Consumers (Sidebar, MobileBottomNav) filter this down by persona + by
 * capability so each role sees an appropriate menu — no hard-coded role
 * branches at the component level.
 */
export const FULL_NAV: NavSection[] = [
  {
    id: "primary",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        requires: "dashboard.view",
        match: (p) => p === "/dashboard" || p.startsWith("/dashboard/"),
      },
      {
        id: "market",
        label: "Job market",
        href: "/market",
        icon: Search,
        requires: "jobs.browseMarket",
        match: (p) => p.startsWith("/market"),
        badgeKey: "offers",
      },
      {
        id: "jobs",
        label: "My jobs",
        href: "/jobs",
        icon: Briefcase,
        match: (p) =>
          p.startsWith("/jobs") ||
          p.startsWith("/execute") ||
          p.startsWith("/offers"),
        badgeKey: "offers",
      },
      {
        id: "schedule",
        label: "Schedule",
        href: "/schedule",
        icon: CalendarClock,
        requires: "availability.manageOwn",
        match: (p) => p.startsWith("/schedule"),
      },
      {
        id: "messages",
        label: "Messages",
        href: "/messages",
        icon: MessageSquareText,
        match: (p) => p.startsWith("/messages"),
        badgeKey: "messages",
      },
    ],
  },
  {
    id: "ops",
    label: "Operations",
    items: [
      {
        id: "team",
        label: "Team",
        href: "/team",
        icon: UsersRound,
        requires: "team.viewRoster",
        match: (p) => p.startsWith("/team"),
      },
      {
        id: "earnings",
        label: "Earnings",
        href: "/earnings",
        icon: Wallet,
        requires: "earnings.viewOwn",
        match: (p) => p.startsWith("/earnings") || p.startsWith("/payouts"),
      },
      {
        id: "documents",
        label: "Documents",
        href: "/documents",
        icon: FileBadge,
        requires: "documents.uploadOwn",
        match: (p) =>
          p.startsWith("/documents") || p.startsWith("/compliance"),
      },
      {
        id: "performance",
        label: "Performance",
        href: "/performance",
        icon: Star,
        requires: "reports.view",
        match: (p) =>
          p.startsWith("/performance") || p.startsWith("/reviews"),
      },
    ],
  },
  {
    id: "secondary",
    items: [
      {
        id: "notifications",
        label: "Notifications",
        href: "/notifications",
        icon: Bell,
        requires: "notifications.view",
        match: (p) => p.startsWith("/notifications"),
        badgeKey: "notifications",
      },
      {
        id: "settings",
        label: "Settings",
        href: "/settings",
        icon: Settings,
        match: (p) => p.startsWith("/settings") || p.startsWith("/profile"),
      },
      {
        id: "help",
        label: "Help",
        href: "/help",
        icon: LifeBuoy,
        match: (p) => p.startsWith("/help") || p.startsWith("/about"),
      },
    ],
  },
];

/**
 * Filter the nav for a given persona. Removes any item whose `requires`
 * capability isn't granted. Drops sections that end up empty.
 */
export function navForPersona(
  persona: ProviderPersona
): NavSection[] {
  return FULL_NAV.map((section) => ({
    ...section,
    items: section.items.filter(
      (item) => !item.requires || can(persona, item.requires)
    ),
  })).filter((section) => section.items.length > 0);
}

/**
 * Bottom-nav items (mobile). Pick the five most important for the persona.
 */
export function mobileNavForPersona(persona: ProviderPersona) {
  const flat = FULL_NAV.flatMap((section) => section.items);
  const essentials: string[] =
    persona === "worker"
      ? ["dashboard", "jobs", "schedule", "messages", "settings"]
      : persona === "company"
      ? ["dashboard", "jobs", "team", "earnings", "settings"]
      : ["dashboard", "market", "jobs", "earnings", "settings"];
  return essentials
    .map((id) => flat.find((i) => i.id === id))
    .filter(Boolean) as NavItem[];
}
