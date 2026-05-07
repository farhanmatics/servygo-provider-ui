import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * Soft 403 banner (FR-3.12). Rendered on `/jobs/out-of-territory` and
 * inline above a job detail when the pro is outside its geo-boundary.
 *
 * Non-blocking: always gives a path back to something useful.
 */
export function TerritoryGuardBanner({
  jobTitle,
  city,
  distanceKm,
  radiusKm,
}: {
  jobTitle?: string;
  city?: string;
  distanceKm?: number;
  radiusKm?: number;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-warning/50 bg-warning/10 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="grid h-10 w-10 place-items-center rounded-full bg-warning/20 text-[#7a5a00]"
          >
            <IconRadar className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7a5a00]">
              Outside your territory
            </p>
            <h2 className="mt-1 font-serif text-xl text-forest">
              {jobTitle
                ? `"${jobTitle}" is outside your service area`
                : "This job is outside your service area"}
            </h2>
            <p className="mt-1 text-sm text-mid">
              {city ? `It's in ${city}` : "The customer"}
              {typeof distanceKm === "number"
                ? `, about ${distanceKm} km away`
                : ""}
              {typeof radiusKm === "number"
                ? `. Your travel radius is set to ${radiusKm} km.`
                : "."}
              {" "}You can still widen your range from Schedule settings if
              you want jobs like this to show up.
            </p>
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button asChild variant="primary">
          <Link href="/schedule">Adjust travel radius</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/jobs?tab=available">Browse in-range jobs</Link>
        </Button>
      </div>
    </div>
  );
}

function IconRadar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M10 10 15 5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="10" cy="10" r="1" fill="currentColor" />
    </svg>
  );
}
