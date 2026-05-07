"use client";

import * as React from "react";
import {
  DEFAULT_LOCALE,
  isSupportedLocale,
  translate,
  type Locale,
} from "./dictionary";

/**
 * Reads the currently selected display language from the general settings
 * mock (same `localStorage` slot the Settings page writes to) and maps it
 * onto our supported locales. Treats any unknown value as the default,
 * so the UI never breaks when we add a language to Settings before wiring
 * a dictionary for it.
 */
function readLocale(): Locale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  try {
    const raw = window.localStorage.getItem("servygo.provider.settings.general");
    if (!raw) return DEFAULT_LOCALE;
    const parsed = JSON.parse(raw) as { language?: string };
    const lang = parsed?.language;
    if (!lang) return DEFAULT_LOCALE;
    // Settings stores "en" / "fr" — normalise to Canadian variants.
    if (lang.startsWith("fr")) return "fr-CA";
    if (lang.startsWith("en")) return "en-CA";
    if (isSupportedLocale(lang)) return lang;
    return DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

function subscribe(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = (e: StorageEvent) => {
    if (e.key === "servygo.provider.settings.general") cb();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}

/**
 * Tiny translation hook. Returns `{ t, locale }`. Safe to call from any
 * client component. Server components should call `translate()` directly
 * with `DEFAULT_LOCALE` until a real server-side locale cookie lands.
 *
 * Usage:
 *   const { t } = useT();
 *   return <button>{t("common.save")}</button>;
 */
export function useT() {
  const locale = React.useSyncExternalStore(
    subscribe,
    readLocale,
    () => DEFAULT_LOCALE
  );

  const t = React.useCallback(
    (key: string, vars?: Record<string, string | number>) =>
      translate(locale, key, vars),
    [locale]
  );

  return { t, locale } as const;
}
