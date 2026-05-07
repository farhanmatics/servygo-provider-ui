"use client";

import * as React from "react";
import Link from "next/link";
import {
  getConsent,
  setConsent,
  subscribe,
} from "@/lib/consent/consent-store";
import {
  getPrivacyAppSettings,
  requestDataExport,
  savePrivacyAppSettings,
} from "@/lib/mock/profile-settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";

export default function SettingsPrivacyPage() {
  const [consent, setConsentState] = React.useState(getConsent);
  const app0 = getPrivacyAppSettings();
  const [bgTrack, setBgTrack] = React.useState(app0.backgroundTracking);
  const [exportAt, setExportAt] = React.useState(app0.dataExportRequestedAt);

  React.useEffect(() => subscribe(() => setConsentState(getConsent())), []);

  React.useEffect(() => {
    const p = getPrivacyAppSettings();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mock localStorage hydrate
    setBgTrack(p.backgroundTracking);
    setExportAt(p.dataExportRequestedAt);
  }, []);

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Consent &amp; cookies</CardTitle>
          <p className="text-[14px] text-stone">
            Mirrors the categories from the cookie banner. Analytics events stay
            gated until analytics is on.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Switch
            checked={consent.functional}
            onChange={(e) => {
              setConsent({ functional: e.target.checked });
              setConsentState(getConsent());
            }}
            label="Functional"
            description="Preferences and features that need a small amount of storage."
          />
          <Switch
            checked={consent.analytics}
            onChange={(e) => {
              setConsent({ analytics: e.target.checked });
              setConsentState(getConsent());
            }}
            label="Analytics"
            description="Helps us understand product usage in aggregate."
          />
          <Switch
            checked={consent.marketing}
            onChange={(e) => {
              setConsent({ marketing: e.target.checked });
              setConsentState(getConsent());
            }}
            label="Marketing"
            description="Occasional product updates and tips."
          />
          <p className="text-[13px] text-stone">
            Full policies:{" "}
            <Link href="/legal/privacy" className="font-medium text-forest underline">
              Privacy
            </Link>
            {" · "}
            <Link href="/legal/cookies" className="font-medium text-forest underline">
              Cookies
            </Link>
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Data controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Switch
            checked={bgTrack}
            onChange={(e) => {
              const v = e.target.checked;
              setBgTrack(v);
              savePrivacyAppSettings({ backgroundTracking: v });
              window.dispatchEvent(new Event("storage"));
              toast({
                tone: "success",
                title: v ? "Background tracking preference on" : "Turned off",
              });
            }}
            label="Background location analytics"
            description="Separate from live job tracking — used for route insights (FR-7.12). See also the Location page."
          />

          <div className="rounded-lg border border-sand/80 bg-warm/40 p-4">
            <p className="text-[14px] font-medium text-forest">Data export</p>
            <p className="mt-1 text-[13px] text-stone">
              Request a copy of your Servygo data (PRV-01 mock). We email a
              download link when &quot;ready&quot;.
            </p>
            {exportAt ? (
              <p className="mt-2 text-[13px] text-forest">
                Requested {new Date(exportAt).toLocaleString()}
              </p>
            ) : null}
            <Button
              type="button"
              size="sm"
              variant="subtle"
              className="mt-3"
              onClick={() => {
                const at = requestDataExport();
                setExportAt(at);
                toast({
                  tone: "success",
                  title: "Export queued (mock)",
                });
              }}
            >
              Request export
            </Button>
          </div>

          <p className="text-[14px] text-stone">
            To close your account, use{" "}
            <Link
              href="/settings/delete-account"
              className="font-medium text-forest underline"
            >
              Delete account
            </Link>{" "}
            — active jobs must finish first.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
