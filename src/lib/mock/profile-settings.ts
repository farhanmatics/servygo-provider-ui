import type { ProviderPersona, ServiceCategory } from "@/lib/auth/types";
import { uid } from "./delay";
import { allJobs } from "./jobs";
import { SEED_TERRITORIES } from "./seeds";

const KEY_PROFILE = "servygo.mock.profilePreferences";
const KEY_GENERAL = "servygo.mock.generalSettings";
const KEY_SECURITY = "servygo.mock.securitySettings";
const KEY_PRIVACY_APP = "servygo.mock.privacyAppSettings";
const KEY_LOCATION = "servygo.mock.locationTracking";
const KEY_NOTIF = "servygo.mock.notificationPreferences";
const KEY_COVERAGE = "servygo.mock.profileCoverage";
const KEY_DELETE = "servygo.mock.deleteAccountRequest";

function dispatch() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("storage"));
}

export type ProfilePreferences = {
  pronouns?: string;
  /** BCP 47-ish label for UI copy */
  preferredLanguage?: string;
  headline?: string;
};

const DEFAULT_PROFILE: ProfilePreferences = {};

export function getProfilePreferences(): ProfilePreferences {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(KEY_PROFILE);
    return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfilePreferences(patch: Partial<ProfilePreferences>) {
  if (typeof window === "undefined") return;
  const next = { ...getProfilePreferences(), ...patch };
  window.localStorage.setItem(KEY_PROFILE, JSON.stringify(next));
  dispatch();
}

export type GeneralAppSettings = {
  language: string;
  theme: "system" | "cream" | "dark";
  timezone: string;
  reducedMotion: boolean;
};

const DEFAULT_GENERAL: GeneralAppSettings = {
  language: "en-CA",
  theme: "cream",
  timezone: "America/Regina",
  reducedMotion: false,
};

export function getGeneralSettings(): GeneralAppSettings {
  if (typeof window === "undefined") return DEFAULT_GENERAL;
  try {
    const raw = window.localStorage.getItem(KEY_GENERAL);
    return raw ? { ...DEFAULT_GENERAL, ...JSON.parse(raw) } : DEFAULT_GENERAL;
  } catch {
    return DEFAULT_GENERAL;
  }
}

export function saveGeneralSettings(patch: Partial<GeneralAppSettings>) {
  if (typeof window === "undefined") return;
  const next = { ...getGeneralSettings(), ...patch };
  window.localStorage.setItem(KEY_GENERAL, JSON.stringify(next));
  dispatch();
}

export type SecuritySettingsState = {
  twoFactorEnabled: boolean;
  biometricEnabled: boolean;
  recoveryCodes: string[];
};

const DEFAULT_SECURITY: SecuritySettingsState = {
  twoFactorEnabled: false,
  biometricEnabled: false,
  recoveryCodes: [],
};

export function getSecuritySettings(): SecuritySettingsState {
  if (typeof window === "undefined") return DEFAULT_SECURITY;
  try {
    const raw = window.localStorage.getItem(KEY_SECURITY);
    return raw ? { ...DEFAULT_SECURITY, ...JSON.parse(raw) } : DEFAULT_SECURITY;
  } catch {
    return DEFAULT_SECURITY;
  }
}

export function saveSecuritySettings(patch: Partial<SecuritySettingsState>) {
  if (typeof window === "undefined") return;
  const next = { ...getSecuritySettings(), ...patch };
  window.localStorage.setItem(KEY_SECURITY, JSON.stringify(next));
  dispatch();
}

export function generateRecoveryCodes(): string[] {
  const codes = Array.from({ length: 8 }, () =>
    Math.floor(Math.random() * 1e10)
      .toString()
      .padStart(10, "0")
  );
  saveSecuritySettings({ recoveryCodes: codes });
  return codes;
}

export type PrivacyAppSettings = {
  backgroundTracking: boolean;
  dataExportRequestedAt?: string;
};

const DEFAULT_PRIVACY_APP: PrivacyAppSettings = {
  backgroundTracking: false,
};

export function getPrivacyAppSettings(): PrivacyAppSettings {
  if (typeof window === "undefined") return DEFAULT_PRIVACY_APP;
  try {
    const raw = window.localStorage.getItem(KEY_PRIVACY_APP);
    return raw ? { ...DEFAULT_PRIVACY_APP, ...JSON.parse(raw) } : DEFAULT_PRIVACY_APP;
  } catch {
    return DEFAULT_PRIVACY_APP;
  }
}

export function savePrivacyAppSettings(patch: Partial<PrivacyAppSettings>) {
  if (typeof window === "undefined") return;
  const next = { ...getPrivacyAppSettings(), ...patch };
  window.localStorage.setItem(KEY_PRIVACY_APP, JSON.stringify(next));
  dispatch();
}

export function requestDataExport(): string {
  const at = new Date().toISOString();
  savePrivacyAppSettings({ dataExportRequestedAt: at });
  return at;
}

export type LocationTrackingSettings = {
  enabled: boolean;
  acknowledgedPolicyAt?: string;
};

const DEFAULT_LOC: LocationTrackingSettings = { enabled: false };

export function getLocationTrackingSettings(): LocationTrackingSettings {
  if (typeof window === "undefined") return DEFAULT_LOC;
  try {
    const raw = window.localStorage.getItem(KEY_LOCATION);
    return raw ? { ...DEFAULT_LOC, ...JSON.parse(raw) } : DEFAULT_LOC;
  } catch {
    return DEFAULT_LOC;
  }
}

export function saveLocationTrackingSettings(
  patch: Partial<LocationTrackingSettings>
) {
  if (typeof window === "undefined") return;
  const next = { ...getLocationTrackingSettings(), ...patch };
  window.localStorage.setItem(KEY_LOCATION, JSON.stringify(next));
  dispatch();
}

export type NotificationTopicKey =
  | "jobs"
  | "messages"
  | "payouts"
  | "compliance"
  | "marketing";

export type NotificationChannelPrefs = {
  email: boolean;
  push: boolean;
  sms: boolean;
};

const DEFAULT_NOTIF: Record<NotificationTopicKey, NotificationChannelPrefs> = {
  jobs: { email: true, push: true, sms: false },
  messages: { email: true, push: true, sms: true },
  payouts: { email: true, push: true, sms: false },
  compliance: { email: true, push: true, sms: true },
  marketing: { email: false, push: false, sms: false },
};

export function getNotificationPreferences(): Record<
  NotificationTopicKey,
  NotificationChannelPrefs
> {
  if (typeof window === "undefined") return DEFAULT_NOTIF;
  try {
    const raw = window.localStorage.getItem(KEY_NOTIF);
    if (!raw) return DEFAULT_NOTIF;
    const parsed = JSON.parse(raw) as Partial<
      Record<NotificationTopicKey, NotificationChannelPrefs>
    >;
    const out = { ...DEFAULT_NOTIF };
    for (const k of Object.keys(DEFAULT_NOTIF) as NotificationTopicKey[]) {
      if (parsed[k]) out[k] = { ...DEFAULT_NOTIF[k], ...parsed[k] };
    }
    return out;
  } catch {
    return DEFAULT_NOTIF;
  }
}

export function saveNotificationPreferences(
  next: Record<NotificationTopicKey, NotificationChannelPrefs>
) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY_NOTIF, JSON.stringify(next));
  dispatch();
}

export type CoveragePreferences = {
  categories: ServiceCategory[];
  territoryIds: string[];
};

const DEFAULT_COVERAGE: CoveragePreferences = {
  categories: ["cleaning"],
  territoryIds: SEED_TERRITORIES.length ? [SEED_TERRITORIES[0]!.id] : [],
};

export function getCoveragePreferences(): CoveragePreferences {
  if (typeof window === "undefined") return DEFAULT_COVERAGE;
  try {
    const raw = window.localStorage.getItem(KEY_COVERAGE);
    return raw ? { ...DEFAULT_COVERAGE, ...JSON.parse(raw) } : DEFAULT_COVERAGE;
  } catch {
    return DEFAULT_COVERAGE;
  }
}

export function saveCoveragePreferences(patch: Partial<CoveragePreferences>) {
  if (typeof window === "undefined") return;
  const cur = getCoveragePreferences();
  const next = {
    categories: patch.categories ?? cur.categories,
    territoryIds: patch.territoryIds ?? cur.territoryIds,
  };
  window.localStorage.setItem(KEY_COVERAGE, JSON.stringify(next));
  dispatch();
}

export function listTerritoryOptions() {
  return SEED_TERRITORIES.map((t) => ({
    id: t.id,
    label: t.name,
    categories: t.categories,
  }));
}

export const ALL_SERVICE_CATEGORIES: ServiceCategory[] = [
  "cleaning",
  "lawn",
  "detailing",
  "hauling",
  "handyman",
  "other",
];

export const SERVICE_CATEGORY_LABEL: Record<ServiceCategory, string> = {
  cleaning: "Cleaning",
  lawn: "Lawn & grounds",
  detailing: "Detailing",
  hauling: "Hauling",
  handyman: "Handyman",
  other: "Other",
};

const TERMINAL_JOB_STATUSES = new Set(["completed", "cancelled"]);

/** Jobs that must finish before account deletion (mock guard). */
export function countBlockingJobsForDeletion(
  persona: ProviderPersona,
  userId: string
): number {
  const jobs = allJobs();
  const open = (status: string) => !TERMINAL_JOB_STATUSES.has(status);
  if (persona === "company") {
    return jobs.filter((j) => open(j.status)).length;
  }
  return jobs.filter((j) => open(j.status) && j.assignedTo === userId).length;
}

export type DeleteAccountState = {
  scheduledFor: string;
  reason: string;
};

export function getDeleteAccountRequest(): DeleteAccountState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY_DELETE);
    return raw ? (JSON.parse(raw) as DeleteAccountState) : null;
  } catch {
    return null;
  }
}

export function scheduleDeleteAccount(reason: string) {
  if (typeof window === "undefined") return;
  const scheduledFor = new Date(
    Date.now() + 14 * 24 * 60 * 60 * 1000
  ).toISOString();
  window.localStorage.setItem(
    KEY_DELETE,
    JSON.stringify({ scheduledFor, reason })
  );
  dispatch();
}

export function cancelDeleteAccount() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY_DELETE);
  dispatch();
}

export function mockActiveSessions() {
  return [
    {
      id: "sess_1",
      label: "This browser · macOS",
      lastActive: new Date().toISOString(),
      current: true,
    },
    {
      id: "sess_2",
      label: "Mobile Safari · iOS",
      lastActive: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
      current: false,
    },
  ];
}

export function createSupportTicket(input: {
  topic: string;
  body: string;
  jobId?: string;
}): string {
  void input;
  return `TKT-${uid("t").toUpperCase().slice(0, 10)}`;
}
