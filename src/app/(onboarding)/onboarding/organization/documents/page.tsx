"use client";

import { ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { DocUploadList } from "@/components/onboarding/doc-upload-row";
import { StepNav } from "@/components/onboarding/step-nav";
import { ORG_DOC_CATALOG } from "@/lib/onboarding/documents";
import { useOrganizationRegistration } from "@/lib/onboarding/registration-provider";

export default function OrgDocumentsStep() {
  const { draft, patch } = useOrganizationRegistration();

  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <header>
        <h2 className="text-[20px] font-semibold text-forest">
          Step 3 · Organisation documents
        </h2>
        <p className="mt-1 text-[13px] text-stone">
          These prove the company is legit and insured. You&apos;ll also
          upload documents for each worker in the next step — the org is
          responsible for both.
        </p>
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-info/30 bg-info/10 p-4 text-[13px] text-[#0e4f7a]">
        <ShieldCheck className="mt-0.5 h-4 w-4 flex-none" />
        <div>
          <p className="font-semibold">
            Org verification &amp; each worker reviewed separately.
          </p>
          <p className="mt-0.5 text-[12.5px] leading-[1.55]">
            Your company and every worker you seed will stay
            <strong> Inactive</strong> until admin verifies the docs
            attached to each. You&apos;ll see a clear per-worker status in
            the roster once we flip the switch.
          </p>
        </div>
      </div>

      <DocUploadList
        requirements={ORG_DOC_CATALOG}
        documents={draft.documents ?? []}
        onChange={(docs) => patch({ documents: docs })}
      />

      <StepNav />
    </Card>
  );
}
