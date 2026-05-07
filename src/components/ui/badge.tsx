import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.02em]",
  {
    variants: {
      tone: {
        forest: "bg-forest/10 text-forest",
        gold: "bg-gold/15 text-[#7a6221]",
        leaf: "bg-leaf/15 text-[#2f5c12]",
        sand: "bg-sand/50 text-forest",
        success: "bg-[#04bf00]/12 text-[#0a7a0a]",
        warning: "bg-warning/20 text-[#7a5a00]",
        danger: "bg-danger/12 text-[#8c1028]",
        info: "bg-info/12 text-[#0e4f7a]",
        cream: "bg-cream text-forest border border-sand/70",
        outline:
          "bg-transparent text-forest border border-sand",
      },
    },
    defaultVariants: {
      tone: "forest",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone }), className)} {...props} />
  );
}
