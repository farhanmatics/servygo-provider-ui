"use client";

import * as React from "react";
import {
  getLocationTrackingSettings,
  saveLocationTrackingSettings,
} from "@/lib/mock/profile-settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";

export default function SettingsLocationTrackingPage() {
  const loc0 = getLocationTrackingSettings();
  const [enabled, setEnabled] = React.useState(loc0.enabled);
  const [ack, setAck] = React.useState(!!loc0.acknowledgedPolicyAt);

  React.useEffect(() => {
    const l = getLocationTrackingSettings();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mock localStorage hydrate
    setEnabled(l.enabled);
    setAck(!!l.acknowledgedPolicyAt);
  }, []);

  const persist = (patch: Parameters<typeof saveLocationTrackingSettings>[0]) => {
    saveLocationTrackingSettings(patch);
    window.dispatchEvent(new Event("storage"));
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="text-xl">Location tracking</CardTitle>
        <p className="text-[14px] text-stone">
          Explicit control for GPS used during active jobs (en route, on site,
          evidence photos). This is separate from marketing or analytics
          background tracking on the Privacy page (FR-7.12).
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <Switch
          checked={ack}
          onChange={(e) => {
            const v = e.target.checked;
            setAck(v);
            if (!v) {
              setEnabled(false);
              persist({
                acknowledgedPolicyAt: undefined,
                enabled: false,
              });
            } else {
              persist({
                acknowledgedPolicyAt: new Date().toISOString(),
              });
            }
          }}
          label="I understand location may be shared with customers during an active booking"
          description="Required before enabling live tracking features in production; stored as a mock acknowledgement timestamp."
        />

        <Switch
          checked={enabled}
          disabled={!ack}
          onChange={(e) => {
            const v = e.target.checked;
            setEnabled(v);
            persist({ enabled: v });
            toast({
              tone: "success",
              title: v ? "Job tracking enabled (mock)" : "Job tracking off",
            });
          }}
          label="Allow Servygo to use this device location for active jobs"
          description={
            !ack
              ? "Acknowledge the policy above first."
              : "When off, you should enter status updates manually in the job cockpit."
          }
        />

        <Button
          type="button"
          variant="subtle"
          onClick={() =>
            toast({
              tone: "success",
              title: "Full policy link would open here (mock)",
            })
          }
        >
          View location policy
        </Button>
      </CardContent>
    </Card>
  );
}
