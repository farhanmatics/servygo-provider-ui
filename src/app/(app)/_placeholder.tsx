import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

/**
 * Lightweight scaffold for Phase-A app pages. Gives every new route a
 * consistent title, intro paragraph, and "coming in Phase X" callout so we
 * can stand up the navigation graph without locking in UI for every screen
 * yet.
 */
export function Placeholder({
  eyebrow,
  title,
  description,
  phase,
  bullets,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  phase: "B" | "C" | "D";
  bullets?: string[];
}) {
  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/dashboard"
        className="inline-flex w-fit items-center gap-1 text-[12.5px] text-stone transition-colors hover:text-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to dashboard
      </Link>
      <header className="flex flex-col gap-2">
        <Eyebrow>{eyebrow}</Eyebrow>
        <SerifHeading as="h1" className="text-[clamp(1.75rem,3vw,2.5rem)]">
          {title}
        </SerifHeading>
        <p className="max-w-prose text-[14.5px] leading-[1.65] text-stone">
          {description}
        </p>
      </header>
      <Card className="p-0">
        <EmptyState
          title={`Shipping in Phase ${phase}`}
          description={
            <>
              The foundation (auth, nav, mock data, design system) is in place;
              this view&apos;s detailed UI is queued for Phase {phase} of the
              upgrade plan.
              {bullets && bullets.length > 0 && (
                <ul className="mt-3 flex flex-col gap-1 text-left text-[13px]">
                  {bullets.map((b) => (
                    <li key={b} className="flex gap-2">
                      <span aria-hidden className="text-gold">
                        •
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </>
          }
        />
      </Card>
    </div>
  );
}
