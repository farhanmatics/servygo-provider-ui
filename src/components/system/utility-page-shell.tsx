import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export function UtilityPageShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <main
      id="main"
      className="flex min-h-dvh flex-col bg-cream px-6 py-10 sm:px-10"
    >
      <Link href="/" className="inline-flex" aria-label="Servygo home">
        <Logo tone="forest" />
      </Link>
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-6 pt-10 text-center sm:pt-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
          {eyebrow}
        </p>
        <h1 className="font-serif text-[clamp(1.75rem,4vw,2.5rem)] leading-tight text-forest">
          {title}
        </h1>
        {description ? (
          <div className="text-[14.5px] leading-[1.65] text-stone">{description}</div>
        ) : null}
        {children}
      </div>
    </main>
  );
}
