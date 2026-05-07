import * as React from "react";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { cn } from "@/lib/utils/cn";

type Props = {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
};

/**
 * The shared wrapper used by every auth form (sign in, register, verify,
 * forgot / reset, invite redemption). Keeps headline + body + footer spacing
 * consistent so every screen has the same rhythm.
 */
export function AuthCard({
  eyebrow,
  title,
  description,
  children,
  footer,
  className,
}: Props) {
  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <header className="flex flex-col gap-2">
        {eyebrow && <Eyebrow tone="mid">{eyebrow}</Eyebrow>}
        <SerifHeading
          as="h1"
          className="text-[clamp(1.75rem,3vw,2.25rem)]"
        >
          {title}
        </SerifHeading>
        {description && (
          <p className="text-[14px] leading-[1.6] text-stone">{description}</p>
        )}
      </header>
      <div className="flex flex-col gap-5">{children}</div>
      {footer && (
        <div className="border-t border-sand/60 pt-5 text-[13px] text-stone">
          {footer}
        </div>
      )}
    </div>
  );
}
