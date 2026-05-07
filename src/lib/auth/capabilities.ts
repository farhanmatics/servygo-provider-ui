import type { ProviderPersona } from "./types";

/**
 * Capability matrix per persona.
 *
 * Resolving UI affordances (nav items, dashboards, quick actions) flows
 * through `can(persona, capability)` so we never hard-code role checks deep
 * inside components.
 */

export type Capability =
  | "dashboard.view"
  | "jobs.browseMarket" // browse open jobs / bid pool
  | "jobs.bid" // place bids on open jobs
  | "jobs.accept" // accept direct offers
  | "jobs.assignToWorker" // org admin assigns to a worker
  | "jobs.execute" // actually perform the work (timers, evidence, complete)
  | "availability.manageOwn"
  | "availability.manageTeam" // org admin manages worker schedules
  | "messages.customer" // threads with customers
  | "messages.team" // internal team chat (org)
  | "earnings.viewOwn"
  | "earnings.viewCompany"
  | "earnings.requestPayout" // pros / org admins
  | "documents.uploadOwn"
  | "documents.manageOrg" // org-level license / insurance
  | "team.invite"
  | "team.manage"
  | "team.viewRoster"
  | "reports.view"
  | "notifications.view"
  | "profile.edit"
  | "profile.editOrg"
  | "settings.billing"
  | "safetyAlert.trigger";

/** Individual provider — does everything for themselves. */
const INDIVIDUAL: ReadonlySet<Capability> = new Set<Capability>([
  "dashboard.view",
  "jobs.browseMarket",
  "jobs.bid",
  "jobs.accept",
  "jobs.execute",
  "availability.manageOwn",
  "messages.customer",
  "earnings.viewOwn",
  "earnings.requestPayout",
  "documents.uploadOwn",
  "reports.view",
  "notifications.view",
  "profile.edit",
  "settings.billing",
  "safetyAlert.trigger",
]);

/** Company provider (admin/owner) — runs the whole show; doesn't usually execute jobs themselves. */
const COMPANY: ReadonlySet<Capability> = new Set<Capability>([
  "dashboard.view",
  "jobs.browseMarket",
  "jobs.bid",
  "jobs.accept",
  "jobs.assignToWorker",
  "availability.manageOwn",
  "availability.manageTeam",
  "messages.customer",
  "messages.team",
  "earnings.viewOwn",
  "earnings.viewCompany",
  "earnings.requestPayout",
  "documents.uploadOwn",
  "documents.manageOrg",
  "team.invite",
  "team.manage",
  "team.viewRoster",
  "reports.view",
  "notifications.view",
  "profile.edit",
  "profile.editOrg",
  "settings.billing",
  "safetyAlert.trigger",
]);

/** Worker under org — executes jobs but can't bid, invite, or see company books. */
const WORKER: ReadonlySet<Capability> = new Set<Capability>([
  "dashboard.view",
  "jobs.execute",
  "availability.manageOwn",
  "messages.customer",
  "messages.team",
  "earnings.viewOwn",
  "documents.uploadOwn",
  "notifications.view",
  "profile.edit",
  "safetyAlert.trigger",
]);

const MATRIX: Record<ProviderPersona, ReadonlySet<Capability>> = {
  individual: INDIVIDUAL,
  company: COMPANY,
  worker: WORKER,
};

export function can(
  persona: ProviderPersona | undefined,
  capability: Capability
): boolean {
  if (!persona) return false;
  return MATRIX[persona].has(capability);
}

/** Convenience bulk check — every capability must be granted. */
export function canAll(
  persona: ProviderPersona | undefined,
  ...caps: Capability[]
): boolean {
  return caps.every((c) => can(persona, c));
}

/** Convenience bulk check — any capability is enough. */
export function canAny(
  persona: ProviderPersona | undefined,
  ...caps: Capability[]
): boolean {
  return caps.some((c) => can(persona, c));
}

/** Short human label used in the topbar badge. */
export function personaLabel(persona: ProviderPersona): string {
  switch (persona) {
    case "individual":
      return "Independent pro";
    case "company":
      return "Company admin";
    case "worker":
      return "Team member";
  }
}
