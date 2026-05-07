"use client";

import * as React from "react";
import Link from "next/link";
import type {
  NotificationChannelPrefs,
  NotificationTopicKey,
} from "@/lib/mock/profile-settings";
import {
  getNotificationPreferences,
  saveNotificationPreferences,
} from "@/lib/mock/profile-settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";

const TOPICS: { key: NotificationTopicKey; label: string; hint: string }[] = [
  {
    key: "jobs",
    label: "Jobs & offers",
    hint: "New offers, schedule changes, reminders.",
  },
  {
    key: "messages",
    label: "Messages",
    hint: "Customer and team threads.",
  },
  {
    key: "payouts",
    label: "Payouts",
    hint: "Transfers, holds, tax docs.",
  },
  {
    key: "compliance",
    label: "Compliance",
    hint: "Document expiry and Trust & Safety.",
  },
  {
    key: "marketing",
    label: "Product updates",
    hint: "Tips, feature announcements (opt-in).",
  },
];

const CHANNELS: (keyof NotificationChannelPrefs)[] = [
  "email",
  "push",
  "sms",
];

export default function SettingsNotificationsPage() {
  const [prefs, setPrefs] = React.useState(getNotificationPreferences);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mock localStorage hydrate
    setPrefs(getNotificationPreferences());
  }, []);

  const update = (
    topic: NotificationTopicKey,
    channel: keyof NotificationChannelPrefs,
    value: boolean
  ) => {
    setPrefs((prev) => {
      const next = {
        ...prev,
        [topic]: { ...prev[topic], [channel]: value },
      };
      saveNotificationPreferences(next);
      window.dispatchEvent(new Event("storage"));
      return next;
    });
  };

  const onSave = () => {
    toast({ tone: "success", title: "Notification preferences saved" });
  };

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-xl">Notifications</CardTitle>
            <p className="mt-1 text-[14px] text-stone">
              Channel × topic matrix (mock). Also see the inbox notification
              center.
            </p>
          </div>
          <Button asChild size="sm" variant="subtle">
            <Link href="/notifications">Open inbox</Link>
          </Button>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-sand text-[12px] uppercase tracking-wide text-stone">
                <th className="pb-3 pr-4 font-medium">Topic</th>
                {CHANNELS.map((c) => (
                  <th key={c} className="pb-3 px-2 font-medium capitalize">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TOPICS.map((t) => (
                <tr key={t.key} className="border-b border-sand/60">
                  <td className="py-4 pr-4 align-top">
                    <span className="font-medium text-forest">{t.label}</span>
                    <p className="mt-0.5 text-[12px] text-stone">{t.hint}</p>
                  </td>
                  {CHANNELS.map((c) => (
                    <td key={c} className="px-2 py-4 align-middle">
                      <Switch
                        className="justify-center"
                        aria-label={`${t.label}, ${c}`}
                        checked={prefs[t.key][c]}
                        onChange={(e) => update(t.key, c, e.target.checked)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Button type="button" variant="primary" onClick={onSave}>
        Done
      </Button>
    </div>
  );
}
