import type { DocumentsSnapshot } from "@/types/portal";
import { DocumentRenewalPanel } from "@/components/compliance/document-renewal-panel";
import { DocumentReuploadCard } from "@/components/compliance/document-reupload-card";
import { SuspensionImpactBanner } from "@/components/compliance/suspension-impact-banner";

type DocumentsCenterProps = {
  snapshot: DocumentsSnapshot;
};

const stateTone = {
  verified: "bg-[var(--mint)] text-[var(--forest)]",
  "pending-review": "bg-[var(--pale)] text-[var(--forest)]",
  expiring: "bg-[var(--pale)] text-[var(--forest)]",
  rejected: "bg-[#fff1f4] text-[var(--ink)]",
};

export function DocumentsCenter({ snapshot }: DocumentsCenterProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-[28px] bg-[linear-gradient(135deg,var(--forest),var(--olive))] px-6 py-6 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
          Documents center
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-5xl leading-none">
          {snapshot.title}
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[rgba(253,250,242,0.82)]">
          {snapshot.summary}
        </p>
      </section>

      <section className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
        <div className="space-y-4">
          {snapshot.documents.map((document) => (
            <div
              key={document.id}
              className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-[var(--forest)]">{document.name}</p>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${stateTone[document.state]}`}
                >
                  {document.state}
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-[var(--stone)]">{document.note}</p>
              {document.dueLabel ? (
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
                  {document.dueLabel}
                </p>
              ) : null}
              {document.renewalAction ? (
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
                  {document.renewalAction}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <DocumentRenewalPanel items={snapshot.renewalQueue} />
        {snapshot.reuploadGuide ? <DocumentReuploadCard guide={snapshot.reuploadGuide} /> : null}
      </section>

      {snapshot.suspensionImpact ? (
        <SuspensionImpactBanner impact={snapshot.suspensionImpact} />
      ) : null}
    </div>
  );
}
