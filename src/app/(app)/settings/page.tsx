"use client";

import * as React from "react";
import {
  getGeneralSettings,
  saveGeneralSettings,
} from "@/lib/mock/profile-settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";

export default function SettingsGeneralPage() {
  const s0 = getGeneralSettings();
  const [language, setLanguage] = React.useState(s0.language);
  const [theme, setTheme] = React.useState(s0.theme);
  const [timezone, setTimezone] = React.useState(s0.timezone);
  const [reducedMotion, setReducedMotion] = React.useState(s0.reducedMotion);

  React.useEffect(() => {
    const s = getGeneralSettings();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mock localStorage hydrate
    setLanguage(s.language);
    setTheme(s.theme);
    setTimezone(s.timezone);
    setReducedMotion(s.reducedMotion);
  }, []);

  const onSave = () => {
    saveGeneralSettings({
      language,
      theme,
      timezone,
      reducedMotion,
    });
    window.dispatchEvent(new Event("storage"));
    toast({ tone: "success", title: "Preferences saved" });
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="text-xl">General</CardTitle>
        <p className="text-[14px] text-stone">
          Locale and display preferences. The cream palette is the supported
          look today; other theme choices are stored for future theming.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <Field label="Language" htmlFor="lang">
          <Select
            id="lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="en-CA">English (Canada)</option>
            <option value="fr-CA">Français (Canada)</option>
          </Select>
        </Field>

        <Field label="Theme" htmlFor="theme">
          <Select
            id="theme"
            value={theme}
            onChange={(e) =>
              setTheme(e.target.value as "system" | "cream" | "dark")
            }
          >
            <option value="cream">Cream (default)</option>
            <option value="system">System</option>
            <option value="dark">Dark (preview)</option>
          </Select>
        </Field>

        <Field
          label="Timezone"
          htmlFor="tz"
          hint="IANA name, e.g. America/Regina"
        >
          <Select
            id="tz"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
          >
            <option value="America/Regina">America/Regina (Saskatchewan)</option>
            <option value="America/Toronto">America/Toronto</option>
            <option value="America/Vancouver">America/Vancouver</option>
            <option value="America/Halifax">America/Halifax</option>
          </Select>
        </Field>

        <Switch
          checked={reducedMotion}
          onChange={(e) => setReducedMotion(e.target.checked)}
          label="Reduce motion"
          description="Prefer less animation where the app supports it."
        />

        <Button type="button" variant="primary" onClick={onSave}>
          Save
        </Button>
      </CardContent>
    </Card>
  );
}
