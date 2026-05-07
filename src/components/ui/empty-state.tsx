import * as React from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Shared empty-state shell used anywhere a list/grid has no data, no matching
 * search results, or hasn't loaded yet.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-sand bg-warm/40 px-6 py-12 text-center",
        className
      )}
    >
      {icon && (
        <span className="grid h-12 w-12 place-items-center rounded-full bg-cream text-mid">
          {icon}
        </span>
      )}
      <h3 className="font-serif text-xl text-forest">{title}</h3>
      {description && (
        <p className="max-w-md text-[13px] leading-[1.55] text-stone">
          {description}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
