"use client";

import * as React from "react";
import { notFound } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import { isCompanyPersona } from "@/lib/mock/team";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Badge } from "@/components/ui/badge";
import { TeamSubnav } from "@/components/team/team-subnav";

export function TeamShell({ children }: { children: React.ReactNode }) {
  const { persona } = useAuth();

  if (!persona) return null;
  if (!isCompanyPersona(persona)) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow tone="gold">Team</Eyebrow>
          <SerifHeading as="h1" className="text-[clamp(1.75rem,3vw,2.5rem)]">
            Workforce &amp; <em className="text-gold italic">invites</em>
          </SerifHeading>
          <p className="max-w-prose text-[14px] leading-[1.65] text-stone">
            Organization admins invite workers, track pending links, and tune
            role scopes. Field staff can&apos;t access this area.
          </p>
        </div>
        <Badge tone="sand">Mock data</Badge>
      </header>

      <TeamSubnav />

      {children}
    </div>
  );
}
