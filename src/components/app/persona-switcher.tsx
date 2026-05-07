"use client";

import * as React from "react";
import {
  Building2,
  HardHat,
  SparkleIcon,
  SwitchCamera,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useAuth } from "@/lib/auth/auth-provider";
import type { ProviderPersona } from "@/lib/auth/types";

const OPTIONS: Array<{
  value: ProviderPersona;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: "individual",
    label: "Independent pro",
    description: "Solo contractor — bids on open jobs and runs their own book.",
    icon: UserRound,
  },
  {
    value: "company",
    label: "Company admin",
    description: "Owner / dispatcher of an organisation with multiple workers.",
    icon: Building2,
  },
  {
    value: "worker",
    label: "Team member",
    description: "Worker invited by a Company admin — executes assigned jobs.",
    icon: HardHat,
  },
];

/**
 * Dev-only persona hopper. Swaps the mock session between the three
 * personas without needing the OTP flow — invaluable when showing demos.
 * Intended to be rendered in the topbar (desktop) only; gated by
 * `NEXT_PUBLIC_SHOW_PERSONA_SWITCHER`.
 */
export function PersonaSwitcher({ className }: { className?: string }) {
  const { persona, switchPersona } = useAuth();
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  if (process.env.NEXT_PUBLIC_SHOW_PERSONA_SWITCHER === "false") return null;
  if (!persona) return null;

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-pill border border-dashed border-gold/60 bg-pale/40 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7a6221] transition-colors hover:bg-pale/70",
          open && "bg-pale/70"
        )}
      >
        <SparkleIcon className="h-3 w-3" />
        Demo persona
        <SwitchCamera className="h-3 w-3" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+6px)] z-40 w-72 overflow-hidden rounded-xl border border-sand/80 bg-cream shadow-[0_24px_60px_rgba(12,21,9,0.12)]"
        >
          <p className="border-b border-sand/60 bg-warm/60 px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-stone">
            Swap persona (demo)
          </p>
          <ul className="p-1">
            {OPTIONS.map((opt) => {
              const active = opt.value === persona;
              const Icon = opt.icon;
              return (
                <li key={opt.value}>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      switchPersona(opt.value);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                      active
                        ? "bg-warm/70"
                        : "hover:bg-warm/70"
                    )}
                  >
                    <span
                      className={cn(
                        "grid h-9 w-9 flex-none place-items-center rounded-lg",
                        active
                          ? "bg-forest text-cream"
                          : "bg-warm text-mid"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-[13px] font-semibold text-forest">
                        {opt.label}
                        {active && (
                          <span className="rounded-full bg-forest/10 px-1.5 py-0.5 text-[9.5px] uppercase tracking-[0.08em] text-forest">
                            Active
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] leading-[1.45] text-stone">
                        {opt.description}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
