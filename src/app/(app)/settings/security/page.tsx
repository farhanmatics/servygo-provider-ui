"use client";

import * as React from "react";
import {
  generateRecoveryCodes,
  getSecuritySettings,
  mockActiveSessions,
  saveSecuritySettings,
} from "@/lib/mock/profile-settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";

export default function SettingsSecurityPage() {
  const sec0 = getSecuritySettings();
  const [twoFa, setTwoFa] = React.useState(sec0.twoFactorEnabled);
  const [bio, setBio] = React.useState(sec0.biometricEnabled);
  const [codes, setCodes] = React.useState(sec0.recoveryCodes);
  const sessions = mockActiveSessions();

  React.useEffect(() => {
    const s = getSecuritySettings();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mock localStorage hydrate
    setTwoFa(s.twoFactorEnabled);
    setBio(s.biometricEnabled);
    setCodes(s.recoveryCodes);
  }, []);

  const persist = (patch: Partial<{ twoFactorEnabled: boolean; biometricEnabled: boolean }>) => {
    saveSecuritySettings(patch);
    window.dispatchEvent(new Event("storage"));
  };

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Sign-in security</CardTitle>
          <p className="text-[14px] text-stone">
            Mock toggles — no real second factor is enrolled in this demo.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Switch
            checked={twoFa}
            onChange={(e) => {
              const v = e.target.checked;
              setTwoFa(v);
              persist({ twoFactorEnabled: v });
              toast({
                tone: "success",
                title: v ? "2FA on (mock)" : "2FA off (mock)",
              });
            }}
            label="Two-factor authentication"
            description="Require a second step when signing in on a new device."
          />
          <Switch
            checked={bio}
            onChange={(e) => {
              const v = e.target.checked;
              setBio(v);
              persist({ biometricEnabled: v });
              toast({
                tone: "success",
                title: v ? "Biometric unlock on (mock)" : "Biometric off (mock)",
              });
            }}
            label="Biometric unlock"
            description="Face ID / fingerprint for returning sessions (FR-1.17)."
          />

          <div className="rounded-lg border border-sand/80 bg-warm/40 p-4">
            <p className="text-[14px] font-medium text-forest">
              Recovery codes
            </p>
            {codes.length ? (
              <ul className="mt-2 grid gap-1 font-mono text-[13px] text-forest">
                {codes.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[13px] text-stone">
                Generate a set of one-time codes for account recovery.
              </p>
            )}
            <Button
              type="button"
              className="mt-3"
              size="sm"
              variant="subtle"
              onClick={() => {
                const next = generateRecoveryCodes();
                setCodes(next);
                toast({
                  tone: "success",
                  title: "New recovery codes generated",
                });
              }}
            >
              {codes.length ? "Regenerate codes" : "Generate codes"}
            </Button>
          </div>

          <Button
            type="button"
            variant="subtle"
            onClick={() =>
              toast({
                tone: "success",
                title: "Password change emailed (mock)",
              })
            }
          >
            Send password reset link
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Active sessions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-[14px]">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-sand/50 pb-3 last:border-0 last:pb-0"
            >
              <div>
                <p className="font-medium text-forest">
                  {s.label}
                  {s.current ? (
                    <span className="ml-2 text-[12px] font-normal text-stone">
                      (this device)
                    </span>
                  ) : null}
                </p>
                <p className="text-[12px] text-stone">
                  Last active {new Date(s.lastActive).toLocaleString()}
                </p>
              </div>
              {!s.current ? (
                <Button
                  type="button"
                  size="sm"
                  variant="subtle"
                  onClick={() =>
                    toast({ tone: "success", title: "Session ended (mock)" })
                  }
                >
                  Sign out
                </Button>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
