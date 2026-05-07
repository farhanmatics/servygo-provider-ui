import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils/cn";

type Size = "xs" | "sm" | "md" | "lg" | "xl";

const SIZE: Record<Size, string> = {
  xs: "h-6 w-6 text-[9px]",
  sm: "h-8 w-8 text-[10px]",
  md: "h-10 w-10 text-[12px]",
  lg: "h-12 w-12 text-[14px]",
  xl: "h-16 w-16 text-[16px]",
};

const PIXELS: Record<Size, number> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 48,
  xl: 64,
};

function initials(name?: string) {
  if (!name) return "SG";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return `${first}${last}`.toUpperCase() || "SG";
}

export function Avatar({
  src,
  name,
  size = "md",
  className,
}: {
  src?: string | null;
  name?: string;
  size?: Size;
  className?: string;
}) {
  const dim = SIZE[size];
  const pixels = PIXELS[size];
  if (src) {
    return (
      <Image
        src={src}
        alt={name ?? "avatar"}
        width={pixels}
        height={pixels}
        className={cn("rounded-full object-cover", dim, className)}
        unoptimized
      />
    );
  }
  return (
    <span
      aria-label={name ?? "avatar"}
      className={cn(
        "inline-grid place-items-center rounded-full bg-forest font-semibold text-cream",
        dim,
        className
      )}
    >
      {initials(name)}
    </span>
  );
}

export function AvatarGroup({
  items,
  size = "sm",
  max = 4,
  className,
}: {
  items: Array<{ src?: string | null; name?: string }>;
  size?: Size;
  max?: number;
  className?: string;
}) {
  const visible = items.slice(0, max);
  const extra = items.length - visible.length;
  return (
    <div className={cn("inline-flex -space-x-2", className)}>
      {visible.map((item, i) => (
        <Avatar
          key={i}
          src={item.src}
          name={item.name}
          size={size}
          className="ring-2 ring-cream"
        />
      ))}
      {extra > 0 && (
        <span
          className={cn(
            "inline-grid place-items-center rounded-full bg-warm font-semibold text-mid ring-2 ring-cream",
            SIZE[size]
          )}
        >
          +{extra}
        </span>
      )}
    </div>
  );
}
