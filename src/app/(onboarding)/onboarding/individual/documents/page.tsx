"use client";

import { ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { DocUploadList } from "@/components/onboarding/doc-upload-row";
import { StepNav } from "@/components/onboarding/step-nav";
import { INDIVIDUAL_DOC_CATALOG } from "@/lib/onboarding/documents";
import { useIndividualRegistration } from "@/lib/onboarding/registration-provider";

export default function IndividualDocumentsStep() {
  const { draft, patch } = useIndividualRegistration();

  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <header>
        <h2 className="text-[20px] font-semibold text-forest">
          Step 4 · Verification documents
        </h2>
        <p className="mt-1 text-[13px] text-stone">
          Everything lives encrypted and never leaves our verification
          team. Customers only ever see a <em>Verified</em> badge — never
          the underlying files.
        </p>
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-info/30 bg-info/10 p-4 text-[13px] text-[#0e4f7a]">
        <ShieldCheck className="mt-0.5 h-4 w-4 flex-none" />
        <div>
          <p className="font-semibold">Verification takes 1–2 business days.</p>
          <p className="mt-0.5 text-[12.5px] leading-[1.55]">
            Your account will show as <strong>Inactive</strong> until our
            admin team reviews your documents. You can still browse the
            app in read-only mode during that time.
          </p>
        </div>
      </div>

      <DocUploadList
        requirements={INDIVIDUAL_DOC_CATALOG}
        documents={draft.documents ?? []}
        onChange={(docs) => patch({ documents: docs })}
      />

      <StepNav />
    </Card>
  );
}
