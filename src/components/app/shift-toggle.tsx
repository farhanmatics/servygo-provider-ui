"use client";

import { cn } from "@/lib/utils/cn";
import { useAuth } from "@/lib/auth/auth-provider";
import { StatusDot } from "@/components/ui/status-dot";

/**
 * Pill-style "I'm available / off shift" toggle pinned to the topbar.
 * Independent pros and workers both use it; company admins don't need it
 * (they dispatch rather than execute) so it's hidden for that persona.
 */
export function ShiftToggle({ className }: { className?: string }) {
  const { user, persona, setShiftActive } = useAuth();

  if (!user || persona === "company") return null;

  const active = !!user.shiftActive;

  return (
    <button
      type="button"
      onClick={() => setShiftActive(!active)}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-2 rounded-pill border px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
        active
          ? "border-leaf/40 bg-leaf/10 text-[#2f5c12] hover:bg-leaf/15"
          : "border-sand bg-warm text-stone hover:border-mid hover:text-forest",
        className
      )}
    >
      <StatusDot tone={active ? "leaf" : "stone"} pulse={active} />
      {active ? "On shift" : "Off shift"}
    </button>
  );
}
