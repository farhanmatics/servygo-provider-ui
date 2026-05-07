import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 rounded-pill font-sans font-semibold tracking-[0.02em] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] disabled:pointer-events-none disabled:opacity-50 select-none",
  {
    variants: {
      variant: {
        primary:
          "bg-gold text-ink shadow-[0_6px_20px_rgba(200,164,74,0.25)] hover:bg-gilt hover:-translate-y-[2px] hover:shadow-[0_16px_48px_rgba(200,164,74,0.3)] active:translate-y-0 active:scale-[0.98]",
        forest:
          "bg-forest text-cream hover:bg-olive hover:-translate-y-[2px] active:scale-[0.98]",
        ghost:
          "bg-transparent text-cream border border-cream/20 hover:border-cream/45 hover:bg-cream/5 hover:-translate-y-[2px]",
        outline:
          "bg-transparent text-forest border border-sand hover:border-mid hover:bg-warm/60",
        subtle:
          "bg-warm text-forest hover:bg-linen hover:-translate-y-[1px]",
        link: "bg-transparent text-mid underline underline-offset-4 hover:text-leaf px-0",
        danger:
          "bg-danger text-white hover:brightness-110 hover:-translate-y-[2px] active:scale-[0.98]",
      },
      size: {
        sm: "h-9 px-4 text-[13px]",
        md: "h-11 px-6 text-[14px]",
        lg: "h-[52px] px-9 text-[15px]",
        icon: "h-10 w-10",
      },
      full: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      full: false,
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, full, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, full }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
