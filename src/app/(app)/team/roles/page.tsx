"use client";

import * as React from "react";
import {
  DEFAULT_TEAM_ROLES,
  saveTeamRoleScopes,
  teamRolesEffective,
} from "@/lib/mock/team";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const ALL_SCOPES = Array.from(
  new Set(DEFAULT_TEAM_ROLES.flatMap((r) => r.scopes))
).sort();

export default function TeamRolesPage() {
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  const roles = teamRolesEffective();

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-stone">
        FR-1.16 — mock RBAC matrix. Toggles persist in{" "}
        <code className="text-mid">localStorage</code> for this browser.
      </p>

      {roles.map((role) => (
        <RoleEditor
          key={`${role.id}-${role.scopes.join("|")}`}
          label={role.label}
          description={role.description}
          scopes={role.scopes}
          onSave={(next) => {
            saveTeamRoleScopes(role.id, next);
            setTick((n) => n + 1);
          }}
        />
      ))}
    </div>
  );
}

function RoleEditor({
  label,
  description,
  scopes,
  onSave,
}: {
  label: string;
  description: string;
  scopes: string[];
  onSave: (next: string[]) => void;
}) {
  const [local, setLocal] = React.useState(() => new Set(scopes));

  function toggle(s: string) {
    setLocal((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return next;
    });
  }

  return (
    <Card className="p-5">
      <h3 className="font-serif text-lg text-forest">{label}</h3>
      <p className="mt-1 text-sm text-stone">{description}</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {ALL_SCOPES.map((s) => (
          <li key={s}>
            <label className="flex cursor-pointer items-center gap-2 text-[13px]">
              <input
                type="checkbox"
                checked={local.has(s)}
                onChange={() => toggle(s)}
              />
              <span className="font-mono text-[12px] text-forest">{s}</span>
            </label>
          </li>
        ))}
      </ul>
      <Button
        type="button"
        variant="primary"
        className="mt-4"
        onClick={() => onSave([...local])}
      >
        Save {label}
      </Button>
    </Card>
  );
}
