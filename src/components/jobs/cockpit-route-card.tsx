"use client";

import Link from "next/link";
import { MapPin, Navigation } from "lucide-react";
import type { Job } from "@/lib/mock/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/**
 * Route / location preview on the cockpit. Visual placeholder stands in for
 * the real Mapbox view until Phase C lands the live map. The "Open in Maps"
 * action is always a real deep-link.
 */
export function CockpitRouteCard({ job, etaMin }: { job: Job; etaMin?: number }) {
  return (
    <Card className="overflow-hidden p-0">
      <div
        aria-hidden
        className="relative h-44 w-full bg-gradient-to-br from-forest/25 via-leaf/25 to-sand/50"
      >
        <div className="absolute inset-0 grid place-items-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-forest text-cream shadow-[0_10px_30px_rgba(12,21,9,0.35)] motion-safe:animate-[breathe_3.5s_ease-in-out_infinite]">
            <MapPin className="h-5 w-5" />
          </span>
        </div>
        <RouteDecorations />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest/80 to-transparent p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-cream/80">
            {job.status === "enroute"
              ? "Live route"
              : job.status === "arrived"
              ? "You're on site"
              : "Destination"}
          </p>
          <p className="text-sm font-semibold text-cream">
            {job.location.label}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand/60 p-5">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-forest">
            {job.location.addressLine}
          </p>
          <p className="text-xs text-mid">
            {job.location.city}, {job.location.region} ·{" "}
            {job.location.postalCode}
          </p>
          {typeof etaMin === "number" ? (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-pill border border-leaf/30 bg-leaf/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#2f5c12]">
              <Navigation className="h-3 w-3" />
              ETA ~ {etaMin} min
            </p>
          ) : null}
        </div>
        <Button asChild variant="outline" size="sm">
          <Link
            href={`https://www.google.com/maps/dir/?api=1&destination=${job.location.lat},${job.location.lng}`}
            target="_blank"
            rel="noreferrer"
          >
            Open in Maps
          </Link>
        </Button>
      </div>
    </Card>
  );
}

function RouteDecorations() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 180"
      className="absolute inset-0 h-full w-full opacity-60"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="trail" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#c8a44a" stopOpacity="0" />
          <stop offset="50%" stopColor="#c8a44a" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#c8a44a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M20,150 C100,120 140,60 200,90 C260,120 320,40 380,70"
        stroke="url(#trail)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="20" cy="150" r="4" fill="#0e3321" />
      <circle cx="380" cy="70" r="5" fill="#c8a44a" />
    </svg>
  );
}
