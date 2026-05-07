/**
 * i18n scaffolding — EN only for launch, FR keys stubbed so the surface
 * is ready the day a translator hands back a dictionary. Everything is
 * additive: no callers are required to flip until we wire a locale
 * switcher. See `use-t.ts` for the runtime hook.
 *
 * Convention:
 *  - Keys are dot-namespaced by surface/feature ("nav.dashboard",
 *    "jobs.status.en-route"). Keep them verb-noun / noun-adjective,
 *    never full sentences with embedded dynamic values — prefer
 *    ICU-style interpolation for those.
 *  - English is the source of truth; every new key ships here first.
 *  - `fr-CA` entries default to the English copy so missing translations
 *    render gracefully rather than showing raw key paths.
 */

export type Locale = "en-CA" | "fr-CA";

export const SUPPORTED_LOCALES: readonly Locale[] = ["en-CA", "fr-CA"] as const;
export const DEFAULT_LOCALE: Locale = "en-CA";

type Dictionary = Record<string, string>;

/** Canonical English (Canada) dictionary. */
export const EN_CA: Dictionary = {
  "app.name": "Servygo",
  "app.tagline": "Run your crew. Win the day.",
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.continue": "Continue",
  "common.retry": "Retry",
  "common.close": "Close",
  "common.loading": "Loading…",
  "common.signOut": "Sign out",
  "common.help": "Help",
  "nav.dashboard": "Dashboard",
  "nav.schedule": "Schedule",
  "nav.jobs": "Jobs",
  "nav.messages": "Messages",
  "nav.earnings": "Earnings",
  "nav.documents": "Documents",
  "nav.performance": "Performance",
  "nav.team": "Team",
  "nav.profile": "Profile",
  "nav.settings": "Settings",
  "nav.help": "Help",
  "auth.signIn": "Sign in",
  "auth.createAccount": "Create account",
  "auth.forgotPassword": "Forgot password?",
  "status.online": "Online",
  "status.offline": "Offline",
  "safety.openTools": "Open safety tools",
};

/**
 * French (Canada) dictionary — intentionally mirrors the EN fallback
 * until launch-time translation. Override entries as translation lands.
 */
export const FR_CA: Dictionary = {
  ...EN_CA,
};

export const DICTIONARIES: Record<Locale, Dictionary> = {
  "en-CA": EN_CA,
  "fr-CA": FR_CA,
};

/**
 * Translate a dot-namespaced key with optional ICU-ish `{name}` slots.
 * Falls back to the English copy and finally to the raw key so missing
 * translations never render as blank.
 */
export function translate(
  locale: Locale,
  key: string,
  vars?: Record<string, string | number>
): string {
  const source = DICTIONARIES[locale] ?? EN_CA;
  const raw = source[key] ?? EN_CA[key] ?? key;
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (_match, name) => {
    const value = vars[name];
    return value === undefined ? `{${name}}` : String(value);
  });
}

/** True if a given locale string is one we currently ship. */
export function isSupportedLocale(value: unknown): value is Locale {
  return typeof value === "string" && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}
