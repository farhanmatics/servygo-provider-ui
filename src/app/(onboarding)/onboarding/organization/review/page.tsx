"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  Building2,
  Check,
  FileCheck2,
  MapPin,
  ShieldCheck,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { categoryLabel } from "@/components/onboarding/service-chip-group";
import { canSubmit, stepsFor } from "@/lib/onboarding/steps";
import { REQUIRED_WORKER_DOCS } from "@/lib/onboarding/documents";
import { useOrganizationRegistration } from "@/lib/onboarding/registration-provider";

export default function OrgReviewStep() {
  const router = useRouter();
  const { draft, submit } = useOrganizationRegistration();
  const ready = canSubmit("organization", draft);
  const steps = stepsFor("organization");
  const workers = draft.workers ?? [];

  const handleSubmit = () => {
    submit();
    toast({
      title: "Organisation sent for verification",
      description:
        "Your org and every worker you added stay Inactive until admin signs off on the documents.",
      tone: "success",
    });
    router.push("/pending-verification");
  };

  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <header>
        <h2 className="text-[20px] font-semibold text-forest">
          Step 6 · Review &amp; submit
        </h2>
        <p className="mt-1 text-[13px] text-stone">
          Triple-check everything. Once you submit, we send your org and
          every seeded worker to our admin review queue.
        </p>
      </header>

      {!ready && (
        <div className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/15 p-4 text-[13px]">
          <AlertTriangle className="mt-0.5 h-4 w-4 flex-none text-[#7a5a00]" />
          <div className="flex-1">
            <p className="font-semibold text-[#7a5a00]">
              A few required steps are still incomplete.
            </p>
            <ul className="mt-1 list-inside list-disc text-[12.5px] text-stone">
              {steps
                .filter((s) => s.required && s.id !== "review")
                .filter((s) => !s.complete(draft))
                .map((s) => (
                  <li key={s.id}>
                    <Link
                      href={s.href}
                      className="font-semibold text-forest hover:text-gold"
                    >
                      {s.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      )}

      <SummarySection
        icon={<Building2 className="h-4 w-4" />}
        title="Business"
        href="/onboarding/organization/business"
      >
        {draft.business?.legalName ? (
          <div className="text-[13px] text-forest">
            <p className="font-semibold">{draft.business.legalName}</p>
            <p className="text-stone">
              {draft.business.businessType ?? "—"}
              {draft.business.businessNumber &&
                ` · BN ${draft.business.businessNumber}`}
            </p>
            {draft.business.primaryContact?.email && (
              <p className="mt-1 text-[12.5px] text-stone">
                Primary contact:{" "}
                {draft.business.primaryContact.firstName}{" "}
                {draft.business.primaryContact.lastName} ·{" "}
                {draft.business.primaryContact.email}
              </p>
            )}
          </div>
        ) : (
          <Empty />
        )}
      </SummarySection>

      <SummarySection
        icon={<Wrench className="h-4 w-4" />}
        title="Services"
        href="/onboarding/organization/services"
      >
        {draft.services?.categories?.length ? (
          <div className="flex flex-wrap gap-1.5">
            {draft.services.categories.map((c) => (
              <Badge key={c} tone="gold">
                {categoryLabel(c)}
              </Badge>
            ))}
          </div>
        ) : (
          <Empty />
        )}
      </SummarySection>

      <SummarySection
        icon={<MapPin className="h-4 w-4" />}
        title="Coverage"
        href="/onboarding/organization/services"
      >
        {draft.coverage?.city ? (
          <p className="text-[13px] text-forest">
            {draft.coverage.city}
            {draft.coverage.region && `, ${draft.coverage.region}`} ·{" "}
            {draft.coverage.radiusKm ?? 15} km radius
          </p>
        ) : (
          <Empty />
        )}
      </SummarySection>

      <SummarySection
        icon={<FileCheck2 className="h-4 w-4" />}
        title="Org documents"
        href="/onboarding/organization/documents"
      >
        {(draft.documents ?? []).length ? (
          <ul className="space-y-1 text-[12.5px] text-stone">
            {draft.documents!.map((d) => (
              <li key={d.kind}>
                <Check className="mr-1 inline-block h-3.5 w-3.5 text-leaf" />
                <span className="text-forest">{d.kind}</span>
                {d.fileName && (
                  <span className="text-stone"> · {d.fileName}</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <Empty />
        )}
      </SummarySection>

      <SummarySection
        icon={<Users className="h-4 w-4" />}
        title={`Workers (${workers.length})`}
        href="/onboarding/organization/workers"
      >
        {workers.length ? (
          <ul className="space-y-2">
            {workers.map((w) => {
              const docsUploaded = (w.documents ?? []).length;
              const baselineMet = REQUIRED_WORKER_DOCS.every((k) =>
                (w.documents ?? []).some((d) => d.kind === k)
              );
              return (
                <li
                  key={w.tempId}
                  className="flex items-center justify-between rounded-lg border border-sand bg-cream px-3 py-2 text-[12.5px]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-forest">
                      <strong>
                        {w.firstName} {w.lastName}
                      </strong>
                      {w.title && (
                        <span className="ml-1 text-stone">· {w.title}</span>
                      )}
                    </p>
                    <p className="truncate text-stone">{w.email}</p>
                  </div>
                  <Badge tone={baselineMet ? "leaf" : "warning"}>
                    {docsUploaded}/{REQUIRED_WORKER_DOCS.length} docs
                  </Badge>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-[12.5px] text-stone">
            No workers seeded — you can invite them later.
          </p>
        )}
      </SummarySection>

      <SummarySection
        icon={<Wallet className="h-4 w-4" />}
        title="Payout"
        href="/onboarding/organization/payout"
      >
        {draft.payout?.skipped ? (
          <p className="text-[13px] text-stone">Skipped for now.</p>
        ) : draft.payout?.accountLast4 ? (
          <p className="text-[13px] text-forest">
            {draft.payout.accountHolderName ?? draft.business?.legalName}
            <span className="text-stone">
              {" "}
              · ending in {draft.payout.accountLast4} ·{" "}
              {draft.payout.commissionPct ?? 70}% worker split
            </span>
          </p>
        ) : (
          <Empty />
        )}
      </SummarySection>

      <div className="mt-2 flex flex-col gap-3 rounded-xl border border-leaf/40 bg-mint/20 p-4 text-[13px] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-forest">
          Ready? The org and every worker stay{" "}
          <strong>Inactive</strong> until admin approves each of them
          individually.
        </p>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-leaf" />
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={!ready}
            onClick={handleSubmit}
          >
            Submit for verification
          </Button>
        </div>
      </div>
    </Card>
  );
}

function Empty() {
  return <p className="text-[12.5px] text-stone">Nothing added yet.</p>;
}

function SummarySection({
  icon,
  title,
  href,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-sand bg-cream/60 p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-stone">
          {icon}
          {title}
        </span>
        <Link
          href={href}
          className="text-[12px] font-semibold text-gold hover:text-gilt"
        >
          Edit
        </Link>
      </div>
      {children}
    </div>
  );
}
