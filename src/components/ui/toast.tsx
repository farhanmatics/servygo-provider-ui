"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

type ToastTone = "neutral" | "success" | "danger" | "gold";
type Toast = {
  id: string;
  title?: string;
  description?: string;
  tone?: ToastTone;
  duration?: number;
};

type ToastCtx = {
  toast: (t: Omit<Toast, "id">) => void;
};

const ToastContext = React.createContext<ToastCtx | null>(null);

const bus: Array<(t: Omit<Toast, "id">) => void> = [];

/** Fire a toast from anywhere in the app — no hook needed. */
export function toast(input: Omit<Toast, "id">) {
  bus.forEach((fn) => fn(input));
}

/**
 * Viewport for live-region toast notifications. Mount once near the top of
 * the tree (root layout) and call `toast(...)` from anywhere.
 */
export function ToastViewport() {
  const [items, setItems] = React.useState<Toast[]>([]);

  React.useEffect(() => {
    const add = (input: Omit<Toast, "id">) => {
      const id = Math.random().toString(36).slice(2, 9);
      const t: Toast = { id, duration: 4000, tone: "neutral", ...input };
      setItems((prev) => [...prev, t]);
      window.setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== id));
      }, t.duration);
    };
    bus.push(add);
    return () => {
      const idx = bus.indexOf(add);
      if (idx >= 0) bus.splice(idx, 1);
    };
  }, []);

  return (
    <div
      aria-live="polite"
      aria-atomic
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6"
    >
      {items.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto w-full max-w-sm rounded-lg border px-4 py-3 shadow-[0_12px_32px_rgba(12,21,9,0.12)] backdrop-blur-md",
            "motion-safe:animate-[fadeInUp_0.45s_cubic-bezier(0.16,1,0.3,1)]",
            t.tone === "success" && "border-leaf/40 bg-cream text-forest",
            t.tone === "danger" && "border-danger/40 bg-cream text-forest",
            t.tone === "gold" && "border-gold/40 bg-cream text-forest",
            (!t.tone || t.tone === "neutral") &&
              "border-sand bg-cream text-forest"
          )}
        >
          {t.title && <p className="text-[14px] font-semibold">{t.title}</p>}
          {t.description && (
            <p className="mt-0.5 text-[13px] text-stone">{t.description}</p>
          )}
        </div>
      ))}
    </div>
  );
}

export function useToast() {
  const ctx = React.useContext(ToastContext);
  return ctx ?? { toast };
}
