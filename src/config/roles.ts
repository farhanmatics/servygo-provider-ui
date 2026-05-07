import { portalRoles, type CapabilitySet, type PortalRole } from "@/types/portal";

const capabilitiesByRole: Record<PortalRole, CapabilitySet> = {
  "provider-company": {
    canManageWorkers: true,
    canViewCompanyMetrics: true,
    canManagePayouts: true,
  },
  "provider-individual": {
    canManageWorkers: false,
    canViewCompanyMetrics: false,
    canManagePayouts: true,
  },
  worker: {
    canManageWorkers: false,
    canViewCompanyMetrics: false,
    canManagePayouts: false,
  },
};

export function isPortalRole(value: string): value is PortalRole {
  return portalRoles.includes(value as PortalRole);
}

export function getCapabilitiesForRole(role: PortalRole): CapabilitySet {
  return capabilitiesByRole[role];
}
