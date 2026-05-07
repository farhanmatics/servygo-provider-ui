import type { PortalRole } from "@/types/portal";

export type PortalSection =
  | "jobs"
  | "schedule"
  | "team"
  | "earnings"
  | "documents"
  | "issues"
  | "settings";

const roleDescriptors: Record<PortalRole, string> = {
  "provider-company": "company provider",
  "provider-individual": "individual provider",
  worker: "worker",
};

export function getSectionPlaceholderCopy(
  role: PortalRole,
  section: PortalSection,
) {
  const roleDescriptor = roleDescriptors[role];
  const title = `${section.charAt(0).toUpperCase()}${section.slice(1)} foundation`;

  return {
    title,
    description: `This ${section} surface is scaffolded for the ${roleDescriptor} experience and ready for phase-specific implementation on top of the shared shell.`,
  };
}
