"use client";

import { useSearchParams } from "next/navigation";
import { findJobById } from "@/lib/mock/jobs";
import { TerritoryGuardBanner } from "@/components/jobs/territory-guard-banner";
import { Card } from "@/components/ui/card";

/**
 * Soft 403 landing page — used when the app refuses to deep-link a
 * worker into a job outside their geo-boundary (FR-3.12). Accepts
 * `?job=<id>&distance=<km>&radius=<km>` query params so other screens
 * can jump users here with useful context.
 */
export default function OutOfTerritoryPage() {
  const params = useSearchParams();
  const jobId = params.get("job");
  const distance = num(params.get("distance"));
  const radius = num(params.get("radius"));
  const job = jobId ? findJobById(jobId) : undefined;

  return (
    <div className="flex flex-col gap-5">
      <TerritoryGuardBanner
        jobTitle={job?.title}
        city={job?.location.city}
        distanceKm={distance ?? undefined}
        radiusKm={radius ?? undefined}
      />

      <Card className="p-6">
        <h2 className="font-serif text-xl text-forest">Why you&apos;re seeing this</h2>
        <p className="mt-2 text-sm text-mid">
          Servygo keeps travel sustainable by matching work within your
          published radius. If you&apos;ve just moved or want to take on an
          occasional long-haul, widen the circle in Schedule settings — we&apos;ll
          start showing jobs from the new range immediately.
        </p>
        <ul className="mt-4 grid gap-2 text-sm text-mid">
          <li>• Radius can be set between 3 km and 60 km.</li>
          <li>
            • Travel time over 45 minutes shows a heads-up before you accept.
          </li>
          <li>
            • Organization admins can assign you a wider radius per job
            (FR-4.1).
          </li>
        </ul>
      </Card>
    </div>
  );
}

function num(s: string | null): number | null {
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
