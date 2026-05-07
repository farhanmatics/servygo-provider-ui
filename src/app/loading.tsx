import { Logo } from "@/components/brand/logo";

export default function RootLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid min-h-dvh place-items-center bg-cream px-6"
    >
      <div className="flex flex-col items-center gap-5 motion-safe:animate-[fadeInUp_0.4s_var(--ease-brand)_both]">
        <Logo tone="forest" />
        <span className="inline-flex h-2 w-24 overflow-hidden rounded-full bg-warm">
          <span className="h-full w-1/3 animate-[pulseDot_1.4s_ease-in-out_infinite] rounded-full bg-forest/70" />
        </span>
        <span className="sr-only">Loading…</span>
      </div>
    </div>
  );
}
