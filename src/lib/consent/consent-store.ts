"use client";

/**
 * Cookie / tracking consent gate for the provider portal.
 *
 * - Essential consent is implicit; we only ask about Functional, Analytics,
 *   and Marketing categories.
 * - Decision is persisted to localStorage as JSON so it survives refreshes.
 * - Subscribers (banner, privacy settings, analytics SDK) listen via
 *   `subscribe()` and re-render when consent changes.
 *
 * No analytics events are emitted until `consent.analytics === true`.
 */

export type ConsentCategory =
  | "essential"
  | "functional"
  | "analytics"
  | "marketing";

export type ConsentChoice = {
  essential: true;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
  /** ISO timestamp of the most recent decision. */
  decidedAt: string | null;
};

const STORAGE_KEY = "servygo.provider:consent";
export const CONSENT_CHANGE_EVENT = "servygo:provider-consent-change";

const DEFAULT_CONSENT: ConsentChoice = {
  essential: true,
  functional: false,
  analytics: false,
  marketing: false,
  decidedAt: null,
};

function read(): ConsentChoice {
  if (typeof window === "undefined") return DEFAULT_CONSENT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONSENT;
    const parsed = JSON.parse(raw) as Partial<ConsentChoice>;
    return {
      essential: true,
      functional: !!parsed.functional,
      analytics: !!parsed.analytics,
      marketing: !!parsed.marketing,
      decidedAt:
        typeof parsed.decidedAt === "string" ? parsed.decidedAt : null,
    };
  } catch {
    return DEFAULT_CONSENT;
  }
}

function write(next: ConsentChoice) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable — ignore */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT));
}

export function getConsent(): ConsentChoice {
  return read();
}

export function hasDecided(): boolean {
  return read().decidedAt !== null;
}

export function setConsent(
  partial: Partial<Omit<ConsentChoice, "essential" | "decidedAt">>
) {
  const current = read();
  write({
    ...current,
    ...partial,
    essential: true,
    decidedAt: new Date().toISOString(),
  });
}

export function acceptAll() {
  write({
    essential: true,
    functional: true,
    analytics: true,
    marketing: true,
    decidedAt: new Date().toISOString(),
  });
}

export function essentialOnly() {
  write({
    essential: true,
    functional: false,
    analytics: false,
    marketing: false,
    decidedAt: new Date().toISOString(),
  });
}

export function resetConsent() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT));
}

export function subscribe(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(CONSENT_CHANGE_EVENT, listener);
  return () => window.removeEventListener(CONSENT_CHANGE_EVENT, listener);
}

/**
 * Mock analytics gate. Real integrations should call `track()` instead of
 * hitting their SDK directly so this consent gate stays the chokepoint.
 */
export function track(event: string, payload?: Record<string, unknown>) {
  const consent = read();
  if (!consent.analytics) return;
  if (process.env.NODE_ENV !== "production") {
    console.info("[servygo.provider:analytics]", event, payload ?? {});
  }
}
