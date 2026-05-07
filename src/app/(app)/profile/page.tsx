"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/lib/auth/auth-provider";
import {
  documentsForScope,
  getAvailabilityFor,
  getCoveragePreferences,
  getProfilePreferences,
  listTerritoryOptions,
  performanceSnapshotForUser,
  SERVICE_CATEGORY_LABEL,
  tierProgramLabel,
  totalWeeklyHours,
} from "@/lib/mock";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function useLocalStorageBump() {
  const [, setN] = React.useState(0);
  React.useEffect(() => {
    const onStorage = () => setN((x) => x + 1);
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
}

export default function ProfileOverviewPage() {
  useLocalStorageBump();
  const { user, persona } = useAuth();

  if (!user || !persona) {
    return (
      <p className="text-stone">
        Sign in to view your profile.
      </p>
    );
  }

  const prefs = getProfilePreferences();
  const coverage = getCoveragePreferences();
  const territories = listTerritoryOptions();
  const territoryLabels = coverage.territoryIds
    .map((id) => territories.find((t) => t.id === id)?.label)
    .filter(Boolean) as string[];
  const docs = documentsForScope(persona, user.id);
  const attention = docs.filter((d) =>
    ["missing", "pending-review", "expires-soon", "expired", "rejected"].includes(
      d.status
    )
  );
  const avail = getAvailabilityFor(user.id);
  const weeklyHrs = totalWeeklyHours(avail);
  const perf = performanceSnapshotForUser(user.id);
  const displayName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  const orgLine =
    persona === "company"
      ? user.organization?.displayName ?? "Organization"
      : persona === "worker"
        ? user.organization?.displayName ?? "Team"
        : null;
  const headline =
    prefs.headline ??
    (persona === "worker" && user.workerTitle
      ? user.workerTitle
      : "Professional services provider");
  const avatar = user.avatarUrl ?? undefined;
  const unopt = avatar?.startsWith("blob:");

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <Card className="flex-1 lg:max-w-md">
        <CardHeader className="flex flex-row items-start gap-4">
          <div className="relative h-20 w-20 flex-none overflow-hidden rounded-full border border-sand bg-warm">
            {avatar ? (
              <Image
                src={avatar}
                alt=""
                fill
                className="object-cover"
                sizes="80px"
                unoptimized={unopt}
              />
            ) : (
              <div className="grid h-full w-full place-items-center font-serif text-2xl text-forest">
                {user.firstName?.[0]}
                {user.lastName?.[0]}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <CardTitle className="text-xl">{displayName}</CardTitle>
            {prefs.pronouns ? (
              <p className="text-[13px] text-stone">{prefs.pronouns}</p>
            ) : null}
            <p className="text-[14px] text-forest">{headline}</p>
            {orgLine ? (
              <p className="text-[13px] text-stone">{orgLine}</p>
            ) : null}
            <div className="flex flex-wrap gap-2 pt-2">
              <Button asChild size="sm" variant="primary">
                <Link href="/profile/edit">Edit profile</Link>
              </Button>
              <Button asChild size="sm" variant="subtle">
                <Link href="/profile/coverage">Coverage</Link>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 border-t border-sand/60 pt-4 text-[14px]">
          <div className="flex justify-between gap-4">
            <span className="text-stone">Email</span>
            <span className="text-right font-medium text-forest">
              {user.email}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-stone">Phone</span>
            <span className="text-right font-medium text-forest">
              {user.phone}
            </span>
          </div>
          {prefs.preferredLanguage ? (
            <div className="flex justify-between gap-4">
              <span className="text-stone">Language</span>
              <span className="text-right font-medium text-forest">
                {prefs.preferredLanguage}
              </span>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="flex flex-1 flex-col gap-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-[14px]">
              <p>
                <span className="text-stone">Rating </span>
                <strong>
                  {perf.rating.toFixed(1)} ({perf.ratingCount} reviews)
                </strong>
              </p>
              <p>
                <span className="text-stone">Completed jobs </span>
                <strong>{perf.completedJobs}</strong>
              </p>
              <p>
                <span className="text-stone">Program </span>
                <strong>{tierProgramLabel(perf.rankingTier)}</strong>
              </p>
              <Button asChild size="sm" variant="subtle" className="mt-2">
                <Link href="/performance">View reports</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Availability</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-[14px]">
              <p>
                <span className="text-stone">Weekly hours </span>
                <strong>{weeklyHrs}h</strong>
              </p>
              <p>
                <span className="text-stone">Travel radius </span>
                <strong>{avail.travelRadiusKm} km</strong>
              </p>
              <Button asChild size="sm" variant="subtle" className="mt-2">
                <Link href="/schedule">Manage schedule</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">Documents</CardTitle>
            <Button asChild size="sm" variant="subtle">
              <Link href="/documents">Open shelf</Link>
            </Button>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 text-[14px]">
            <Badge tone="sand">{docs.length} on file</Badge>
            {attention.length > 0 ? (
              <Badge tone="gold">{attention.length} need attention</Badge>
            ) : (
              <Badge tone="forest">All clear</Badge>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">Coverage</CardTitle>
            <Button asChild size="sm" variant="subtle">
              <Link href="/profile/coverage">Edit</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 text-[14px]">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wide text-stone">
                Services
              </p>
              <ul className="mt-1 flex flex-wrap gap-2">
                {coverage.categories.map((c) => (
                  <li key={c}>
                    <Badge tone="sand">{SERVICE_CATEGORY_LABEL[c]}</Badge>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wide text-stone">
                Territories (mock labels)
              </p>
              <p className="mt-1 text-forest">
                {territoryLabels.length
                  ? territoryLabels.join(" · ")
                  : "None selected"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
