"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import { DOCUMENT_KIND_LABEL, saveNewDocument } from "@/lib/mock/documents";
import type { DocumentKind } from "@/lib/mock/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PhotoUploader } from "@/components/ui/photo-uploader";
import { toast } from "@/components/ui/toast";

const ALL_KINDS = Object.keys(DOCUMENT_KIND_LABEL) as DocumentKind[];

function kindsForPersona(
  persona: "individual" | "company" | "worker"
): DocumentKind[] {
  if (persona === "company") return ALL_KINDS;
  return ALL_KINDS.filter((k) => k !== "business-licence");
}

export default function NewDocumentPage() {
  const router = useRouter();
  const { persona, user } = useAuth();
  const [kind, setKind] = React.useState<DocumentKind | "">("");
  const [issuingAuthority, setIssuingAuthority] = React.useState("");
  const [documentNumber, setDocumentNumber] = React.useState("");
  const [expiresAt, setExpiresAt] = React.useState("");
  const [photos, setPhotos] = React.useState<string[]>([]);
  const [consent, setConsent] = React.useState(false);

  if (!persona || !user) return null;

  if (!can(persona, "documents.uploadOwn")) {
    return (
      <Card className="max-w-lg p-6 text-sm text-stone">
        You don&apos;t have permission to upload documents for this account.
      </Card>
    );
  }

  const userId = user.id;
  const kinds = kindsForPersona(persona);
  const effectiveKind = (kind || kinds[0]) as DocumentKind;

  function submit() {
    if (!consent) {
      toast({
        tone: "gold",
        title: "Consent required",
        description: "Confirm PRV-01 processing notice to continue.",
      });
      return;
    }
    if (photos.length === 0) {
      toast({
        tone: "gold",
        title: "Add a file",
        description: "Upload at least one clear image (mock).",
      });
      return;
    }
    const row = saveNewDocument({
      ownerId: userId,
      kind: effectiveKind,
      label: DOCUMENT_KIND_LABEL[effectiveKind],
      issuingAuthority: issuingAuthority.trim() || undefined,
      documentNumber: documentNumber.trim() || undefined,
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
      previewUrls: photos,
    });
    toast({
      tone: "success",
      title: "Document submitted",
      description: "Queued for Trust & Safety review (mock).",
    });
    router.push(`/documents/${row.id}`);
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <Card className="p-6">
        <h2 className="font-serif text-xl text-forest">Upload document</h2>
        <p className="mt-2 text-sm text-stone">
          FR-12.3 — type, metadata, and evidence. Nothing leaves this browser
          in the demo.
        </p>

        <Field label="Document type" className="mt-6" htmlFor="kind">
          <Select
            id="kind"
            value={kind || kinds[0]}
            onChange={(e) => setKind(e.target.value as DocumentKind)}
          >
            {kinds.map((k) => (
              <option key={k} value={k}>
                {DOCUMENT_KIND_LABEL[k]}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          label="Issuing authority (optional)"
          className="mt-4"
          htmlFor="auth"
        >
          <Input
            id="auth"
            value={issuingAuthority}
            onChange={(e) => setIssuingAuthority(e.target.value)}
            placeholder="e.g. CRA, SGI, insurer name"
          />
        </Field>

        <Field
          label="Reference / policy # (optional)"
          className="mt-4"
          htmlFor="num"
        >
          <Input
            id="num"
            value={documentNumber}
            onChange={(e) => setDocumentNumber(e.target.value)}
          />
        </Field>

        <Field label="Expiry date (optional)" className="mt-4" htmlFor="exp">
          <Input
            id="exp"
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
          />
        </Field>

        <div className="mt-5">
          <PhotoUploader
            value={photos}
            onChange={setPhotos}
            max={4}
            label="Evidence photos"
            hint="Drag in scans or photos — mock object URLs only."
          />
        </div>

        <div className="mt-6 rounded-xl border border-sand bg-warm/35 p-4 text-[13px] leading-relaxed text-stone">
          <p className="font-semibold text-forest">PRV-01 — Document processing</p>
          <p className="mt-2">
            By submitting, you confirm Servygo may collect, verify, and retain
            this document for compliance, safety, and fraud-prevention purposes
            as described in our Privacy Policy (mock consent copy).
          </p>
          <label className="mt-3 flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1"
            />
            <span>I agree to this processing for this upload.</span>
          </label>
        </div>

        <Button
          type="button"
          variant="primary"
          className="mt-6"
          onClick={submit}
        >
          Submit for review
        </Button>
      </Card>
    </div>
  );
}
