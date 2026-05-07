import { getCapabilitiesForRole } from "@/config/roles";
import type { NavItem, PortalRole } from "@/types/portal";

export function getNavigationForRole(role: PortalRole): NavItem[] {
  const capabilities = getCapabilitiesForRole(role);
  const baseHref = `/${role}`;

  const items: NavItem[] = [
    { href: `${baseHref}/overview`, label: "Overview" },
    { href: `${baseHref}/jobs`, label: "Jobs" },
    { href: `${baseHref}/messages`, label: "Messages" },
    { href: `${baseHref}/schedule`, label: "Schedule" },
    { href: `${baseHref}/notifications`, label: "Notifications" },
  ];

  if (capabilities.canManageWorkers) {
    items.push({ href: `${baseHref}/team`, label: "Team" });
  }

  if (capabilities.canManagePayouts) {
    items.push({ href: `${baseHref}/earnings`, label: "Earnings" });
  }

  items.push(
    { href: `${baseHref}/documents`, label: "Documents" },
    { href: `${baseHref}/performance`, label: "Performance" },
    { href: `${baseHref}/issues`, label: "Reviews & Issues" },
    { href: `${baseHref}/settings`, label: "Settings" },
  );

  return items;
}
