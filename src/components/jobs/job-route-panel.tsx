import type { RouteSuggestion } from "@/types/portal";

type JobRoutePanelProps = {
  routeLabel: string;
  suggestions: RouteSuggestion[];
};

export function JobRoutePanel({ routeLabel, suggestions }: JobRoutePanelProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Route guidance
      </h3>
      <p className="mt-4 text-sm font-semibold text-[var(--forest)]">{routeLabel}</p>
      <div className="mt-4 space-y-3">
        {suggestions.map((suggestion) => (
          <div
            key={suggestion.label}
            className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
          >
            <p className="text-sm font-semibold text-[var(--forest)]">
              {suggestion.label}
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
              {suggestion.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
