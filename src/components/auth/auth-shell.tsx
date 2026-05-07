import Image from "next/image";
import type { ReactNode } from "react";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  summary?: string;
  children: ReactNode;
  aside?: ReactNode;
};

export function AuthShell({
  eyebrow,
  title,
  summary,
  children,
  aside,
}: AuthShellProps) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#ebf5d4_0%,#fdfaf2_55%,#f5f0e4_100%)] px-3 py-6 text-[var(--body)] sm:px-4 sm:py-8 lg:px-6 lg:py-10">
      <div className="mx-auto max-w-[1040px] rounded-[30px] border border-[rgba(12,21,9,0.08)] bg-[rgba(253,250,242,0.92)] px-4 py-5 shadow-[0_24px_80px_rgba(12,21,9,0.1)] backdrop-blur sm:rounded-[36px] sm:px-6 sm:py-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--mid)]">
              {eyebrow}
            </p>
            <h1 className="mt-3 max-w-4xl font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)] sm:text-4xl lg:text-5xl">
              {title}
            </h1>
            {summary ? (
              <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--stone)] sm:text-base sm:leading-7">
                {summary}
              </p>
            ) : null}
          </div>
          <div className="w-full rounded-[24px] border border-[rgba(12,21,9,0.08)] bg-white/90 px-4 py-4 shadow-[0_18px_44px_rgba(12,21,9,0.08)] sm:max-w-[320px] lg:mt-1">
            <Image
              src="/logos/lg/1.png"
              alt="Servygo logo"
              width={2930}
              height={632}
              className="h-auto w-full"
              priority
            />
            {aside ? <div className="mt-4">{aside}</div> : null}
          </div>
        </div>
        <div className="mt-8 sm:mt-10">{children}</div>
      </div>
    </main>
  );
}
