"use client";

import * as React from "react";
import { useAuth } from "@/lib/auth/auth-provider";
import type { ServiceCategory } from "@/lib/auth/types";
import {
  ALL_SERVICE_CATEGORIES,
  getCoveragePreferences,
  listTerritoryOptions,
  saveCoveragePreferences,
  SERVICE_CATEGORY_LABEL,
} from "@/lib/mock/profile-settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";

export default function ProfileCoveragePage() {
  const { user, persona } = useAuth();
  const territories = listTerritoryOptions();

  const [categories, setCategories] = React.useState<ServiceCategory[]>([
    "cleaning",
  ]);
  const [territoryIds, setTerritoryIds] = React.useState<string[]>([]);

  React.useEffect(() => {
    const p = getCoveragePreferences();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mock localStorage hydrate
    setCategories(p.categories);
    setTerritoryIds(p.territoryIds);
  }, []);

  if (!user) {
    return <p className="text-stone">Sign in to edit coverage.</p>;
  }

  const toggleCategory = (c: ServiceCategory) => {
    setCategories((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const toggleTerritory = (id: string) => {
    setTerritoryIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const onSave = () => {
    if (categories.length === 0) {
      toast({
        tone: "danger",
        title: "Pick at least one service category",
      });
      return;
    }
    saveCoveragePreferences({ categories, territoryIds });
    window.dispatchEvent(new Event("storage"));
    toast({ tone: "success", title: "Coverage saved" });
  };

  const orgCategories =
    persona !== "individual" ? user.organization?.categories : undefined;

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Services you offer</CardTitle>
          <p className="text-[14px] text-stone">
            Mock categories only — real routing would validate against
            compliance and territory polygons.
          </p>
          {orgCategories?.length ? (
            <p className="text-[13px] text-stone">
              Organization approved categories:{" "}
              {orgCategories.map((c) => SERVICE_CATEGORY_LABEL[c]).join(", ")}.
            </p>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-3">
          {ALL_SERVICE_CATEGORIES.map((c) => (
            <Switch
              key={c}
              checked={categories.includes(c)}
              onChange={() => toggleCategory(c)}
              label={SERVICE_CATEGORY_LABEL[c]}
              description={
                orgCategories?.length && !orgCategories.includes(c)
                  ? "Outside org approval — demo only."
                  : undefined
              }
            />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Territories</CardTitle>
          <p className="text-[14px] text-stone">
            Seed labels stand in for drawn service areas (no map editor in this
            slice).
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {territories.map((t) => (
            <Switch
              key={t.id}
              checked={territoryIds.includes(t.id)}
              onChange={() => toggleTerritory(t.id)}
              label={t.label}
              description={`Categories in seed: ${t.categories
                .map((c) => SERVICE_CATEGORY_LABEL[c])
                .join(", ")}`}
            />
          ))}
        </CardContent>
      </Card>

      <Button type="button" variant="primary" onClick={onSave}>
        Save coverage
      </Button>
    </div>
  );
}
