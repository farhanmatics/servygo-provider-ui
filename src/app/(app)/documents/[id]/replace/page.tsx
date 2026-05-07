"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { can } from "@/lib/auth/capabilities";
import { documentByIdForUser, replaceDocument } from "@/lib/mock/documents";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { PhotoUploader } from "@/components/ui/photo-uploader";
import { DocumentStatusChip } from "@/components/ui/document-status-chip";
import { toast } from "@/components/ui/toast";

export default function ReplaceDocumentPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === "string" ? params.id : "";
  const { persona, user } = useAuth();
  const [photos, setPhotos] = React.useState<string[]>([]);
  const [note, setNote] = React.useState("");
  const [consent, setConsent] = React.useState(false);
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  if (!persona || !user) return null;

  if (!can(persona, "documents.uploadOwn")) {
    return (
      <Card className="max-w-lg p-6 text-sm text-stone">
        You can&apos;t replace documents from this account.
      </Card>
    );
  }

  const doc = documentByIdForUser(id, persona, user.id);
  if (!doc) {
    return (
      <Card className="max-w-lg p-6 text-sm text-stone">
        Document not found or you don&apos;t have access.
      </Card>
    );
  }

  if (doc.ownerId !== user.id) {
    return (
      <Card className="max-w-lg p-6 text-sm text-stone">
        Only the document owner can replace this file. Ask the team member to
        sign in and upload from their profile.
      </Card>
    );
  }

  const needsRenewal =
    doc.status === "expired" ||
    doc.status === "rejected" ||
    doc.status === "expires-soon";

  const docId = doc.id;

  function submit() {
    if (!consent) {
      toast({
        tone: "gold",
        title: "Consent required",
        description: "Confirm PRV-01 to submit the replacement.",
      });
      return;
    }
    if (photos.length === 0) {
      toast({
        tone: "gold",
        title: "Add a file",
        description: "Upload at least one replacement image.",
      });
      return;
    }
    replaceDocument({ id: docId, previewUrls: photos, note });
    toast({
      tone: "success",
      title: "Replacement submitted",
      description: "Back in queue for review (mock).",
    });
    router.push(`/documents/${docId}`);
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <Button asChild variant="outline" className="w-fit gap-2 px-2">
        <Link href={`/documents/${doc.id}`}>
          <ArrowLeft className="h-4 w-4" />
          Back to document
        </Link>
      </Button>

      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl text-forest">Replace document</h2>
          <DocumentStatusChip status={doc.status} />
        </div>
        <p className="mt-2 text-sm text-stone">
          FR-12.4 — guided re-upload when a file is{" "}
          <strong>expired</strong>, <strong>rejected</strong>, or{" "}
          <strong>expiring soon</strong>.
        </p>

        {!needsRenewal ? (
          <p className="mt-4 rounded-lg border border-warning/30 bg-warning/15 px-3 py-2 text-[13px] text-[#7a5a00]">
            This document isn&apos;t flagged for renewal. You can still submit
            a new file if something materially changed.
          </p>
        ) : null}

        <ol className="mt-5 list-decimal space-y-2 pl-5 text-[13px] text-stone">
          <li>Capture a clear, well-lit image without glare or cropping.</li>
          <li>Match the issuing authority and reference # on the detail page.</li>
          <li>Submit once — duplicate uploads slow review (mock copy).</li>
        </ol>

        {doc.previewUrl ? (
          <div className="mt-5 rounded-xl border border-sand bg-warm/30 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-stone">
              Current on file
            </p>
            <Image
              src={doc.previewUrl}
              alt=""
              width={280}
              height={180}
              className="mt-2 max-h-[180px] w-auto object-contain"
            />
          </div>
        ) : null}

        <div className="mt-5">
          <PhotoUploader
            value={photos}
            onChange={setPhotos}
            max={4}
            label="Replacement photos"
          />
        </div>

        <Field label="Note to reviewer (optional)" className="mt-4" htmlFor="n">
          <Textarea
            id="n"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="e.g. renewed registration — new plate"
          />
        </Field>

        <div className="mt-6 rounded-xl border border-sand bg-warm/35 p-4 text-[13px] leading-relaxed text-stone">
          <p className="font-semibold text-forest">PRV-01 — Document processing</p>
          <p className="mt-2">
            Replacements are processed under the same privacy & retention rules
            as new uploads (mock).
          </p>
          <label className="mt-3 flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1"
            />
            <span>I agree for this replacement upload.</span>
          </label>
        </div>

        <Button
          type="button"
          variant="primary"
          className="mt-6"
          onClick={submit}
        >
          Submit replacement
        </Button>
      </Card>
    </div>
  );
}
