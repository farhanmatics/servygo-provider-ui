import { AsyncSectionState } from "@/components/states/async-section-state";
import {
  getSectionPlaceholderCopy,
  type PortalSection,
} from "@/config/section-placeholders";
import type { PortalRole } from "@/types/portal";

type FeaturePlaceholderProps = {
  role: PortalRole;
  section: PortalSection;
};

export function FeaturePlaceholder({
  role,
  section,
}: FeaturePlaceholderProps) {
  const copy = getSectionPlaceholderCopy(role, section);

  return (
    <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
      <section className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-6 py-6 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
          Phase 1 route scaffold
        </p>
        <h3 className="mt-3 font-[family-name:var(--font-heading)] text-4xl leading-none text-[var(--forest)]">
          {copy.title}
        </h3>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--stone)]">
          {copy.description}
        </p>
      </section>

      <AsyncSectionState
        title="Mock adapter seam reserved"
        description="Use this section to plug in domain-level services, scenario fixtures, and screen states in later phases without changing the portal shell."
        tone="success"
      />
    </div>
  );
}
