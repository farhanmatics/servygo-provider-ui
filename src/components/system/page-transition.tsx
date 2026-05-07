"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

/**
 * Lightweight, framework-free page transition. Fades + lifts every route the
 * first time its pathname mounts. Uses CSS keyframes declared in globals.css
 * and respects `prefers-reduced-motion`.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div
      key={pathname}
      className="motion-safe:animate-[fadeInUp_0.45s_var(--ease-brand)_both]"
    >
      {children}
    </div>
  );
}
