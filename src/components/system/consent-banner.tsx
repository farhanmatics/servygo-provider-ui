"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, Cookie, Settings2, Shield, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";
import {
  acceptAll,
  essentialOnly,
  getConsent,
  hasDecided,
  setConsent,
  subscribe,
  type ConsentChoice,
} from "@/lib/consent/consent-store";

/**
 * Analytics consent gate. Renders only when the user hasn't recorded a
 * decision yet, then disappears until they reset it from Settings → Privacy.
 */
export function ConsentBanner() {
  // `useSyncExternalStore` keeps this in perfect lockstep with the consent
  // store (localStorage + in-memory) without triggering effect-setState
  // warnings. Server snapshot always reports "not decided" so the banner
  // hydrates consistently.
  const snapshot = React.useSyncExternalStore<{
    needsDecision: boolean;
    choice: ConsentChoice;
  }>(
    subscribe,
    getConsentSnapshot,
    getConsentServerSnapshot
  );

  const [showCustomize, setShowCustomize] = React.useState(false);

  // Keep only user-applied overrides in local state; merge with the external
  // snapshot at render time. This avoids the "setState inside effect" pattern
  // that `react-hooks/set-state-in-effect` warns about.
  const [overrides, setOverrides] = React.useState<
    Partial<Pick<ConsentChoice, "functional" | "analytics" | "marketing">>
  >({});
  const draft: ConsentChoice = React.useMemo(
    () => ({ ...snapshot.choice, ...overrides }),
    [snapshot.choice, overrides]
  );

  if (!snapshot.needsDecision) return null;

  const onAcceptAll = () => acceptAll();
  const onEssentialOnly = () => essentialOnly();
  const onSaveCustom = () =>
    setConsent({
      functional: draft.functional,
      analytics: draft.analytics,
      marketing: draft.marketing,
    });

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-banner-title"
      style={{ marginBottom: "max(env(safe-area-inset-bottom), 0px)" }}
      className={cn(
        "fixed inset-x-0 bottom-3 z-50 mx-auto w-[calc(100%-1.5rem)] max-w-3xl",
        "rounded-2xl border border-sand bg-cream/95 p-4 shadow-[0_30px_60px_rgba(12,21,9,0.18)] backdrop-blur sm:p-5",
        "motion-safe:animate-[fadeInUp_0.45s_var(--ease-brand)_both]"
      )}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <span
          aria-hidden
          className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-warm text-forest"
        >
          <Cookie className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p
            id="consent-banner-title"
            className="font-serif text-[18px] leading-tight text-forest"
          >
            We use a few cookies to run the Servygo portal.
          </p>
          <p className="mt-1 text-[12.5px] leading-[1.55] text-stone">
            Essential cookies keep you signed in and jobs tracked. Optional
            analytics help us tune the portal — no advertising cookies, ever.
            Change anytime in{" "}
            <Link
              href="/settings/privacy"
              className="font-semibold text-mid hover:text-forest"
            >
              Settings → Privacy
            </Link>{" "}
            or read the full{" "}
            <Link
              href="/legal/cookies"
              className="font-semibold text-mid hover:text-forest"
            >
              cookie policy
            </Link>
            .
          </p>

          {showCustomize && (
            <ul className="mt-3 space-y-2 rounded-xl border border-sand bg-warm/50 p-3 text-[12.5px]">
              <ConsentRow
                title="Essential"
                description="Sign-in, job dispatch, fraud prevention. Always on."
                checked
                disabled
              />
              <ConsentRow
                title="Functional"
                description="Remembers language, shift state, and recently viewed items."
                checked={draft.functional}
                onChange={(v) =>
                  setOverrides((o) => ({ ...o, functional: v }))
                }
              />
              <ConsentRow
                title="Analytics"
                description="Aggregated, anonymous usage so we can improve flows."
                checked={draft.analytics}
                onChange={(v) =>
                  setOverrides((o) => ({ ...o, analytics: v }))
                }
              />
              <ConsentRow
                title="Marketing"
                description="Personalised tips in-app. Never sold to third parties."
                checked={draft.marketing}
                onChange={(v) =>
                  setOverrides((o) => ({ ...o, marketing: v }))
                }
              />
            </ul>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {showCustomize ? (
              <>
                <Button size="sm" onClick={onSaveCustom}>
                  <Shield className="h-3.5 w-3.5" /> Save preferences
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowCustomize(false)}
                >
                  <ChevronDown className="h-3.5 w-3.5" /> Hide options
                </Button>
              </>
            ) : (
              <>
                <Button size="sm" onClick={onAcceptAll}>
                  <Shield className="h-3.5 w-3.5" /> Accept all
                </Button>
                <Button size="sm" variant="outline" onClick={onEssentialOnly}>
                  Essential only
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowCustomize(true)}
                >
                  <Settings2 className="h-3.5 w-3.5" /> Customize
                </Button>
              </>
            )}
          </div>
        </div>
        <button
          type="button"
          aria-label="Dismiss for now (treats this session as essential-only)"
          onClick={onEssentialOnly}
          className="-m-1 rounded-full p-1 text-stone transition-colors hover:bg-warm hover:text-forest"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// `useSyncExternalStore` uses Object.is to bail out of unchanged snapshots,
// so we cache by a stable key derived from the store values. Returning a
// fresh object each call would trigger an infinite re-render loop.
let cachedKey = "";
let cachedSnapshot: { needsDecision: boolean; choice: ConsentChoice } | null =
  null;

function getConsentSnapshot() {
  const choice = getConsent();
  const needsDecision = !hasDecided();
  const key = `${needsDecision}|${choice.functional}|${choice.analytics}|${choice.marketing}|${choice.decidedAt ?? "null"}`;
  if (key === cachedKey && cachedSnapshot) return cachedSnapshot;
  cachedKey = key;
  cachedSnapshot = { needsDecision, choice };
  return cachedSnapshot;
}

const SERVER_SNAPSHOT = {
  needsDecision: false,
  choice: {
    essential: true as const,
    functional: true,
    analytics: false,
    marketing: false,
    decidedAt: null,
  } satisfies ConsentChoice,
};

function getConsentServerSnapshot() {
  return SERVER_SNAPSHOT;
}

function ConsentRow({
  title,
  description,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (v: boolean) => void;
}) {
  return (
    <li className="flex items-start justify-between gap-3 rounded-lg bg-cream/80 p-2.5">
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-forest">{title}</p>
        <p className="text-[11.5px] leading-[1.5] text-stone">{description}</p>
      </div>
      <label
        className={cn(
          "relative inline-flex h-5 w-9 flex-none cursor-pointer items-center rounded-full transition-colors",
          checked ? "bg-leaf" : "bg-sand",
          disabled && "cursor-not-allowed opacity-70"
        )}
      >
        <input
          type="checkbox"
          className="sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked)}
        />
        <span
          aria-hidden
          className={cn(
            "absolute h-4 w-4 rounded-full bg-cream shadow transition-transform",
            checked ? "translate-x-[18px]" : "translate-x-[2px]"
          )}
        />
      </label>
    </li>
  );
}
