"use client";

import * as React from "react";
import { Check, Info, Trash2, Upload } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";
import type { DocumentDraft } from "@/lib/onboarding/types";
import type { DocumentRequirement } from "@/lib/onboarding/documents";

/**
 * One row for a single document requirement:
 * - Label + "why we need this" tooltip/helper text
 * - Upload / replace button
 * - Optional expiry date picker
 * - Status chip + remove action
 *
 * We intentionally do NOT persist blobs — on sessionStorage rehydrate,
 * the draft will still know the `fileName` + `uploadedAt` even if the
 * actual blob:// URL is no longer resolvable. That mirrors what would
 * happen with a real signed-URL flow after a session expires.
 */

type Props = {
  requirement: DocumentRequirement;
  value?: DocumentDraft;
  onChange: (next: DocumentDraft | undefined) => void;
  /** When true, the row renders in a compact "inline worker row" mode. */
  compact?: boolean;
};

export function DocUploadRow({ requirement, value, onChange, compact }: Props) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const uploaded = !!value?.fileName;

  const handleFile = (file: File) => {
    const previewUrl = URL.createObjectURL(file);
    onChange({
      kind: requirement.kind,
      fileName: file.name,
      previewUrl,
      uploadedAt: new Date().toISOString(),
      expiresAt: value?.expiresAt,
    });
  };

  const clear = () => {
    if (value?.previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(value.previewUrl);
    }
    onChange(undefined);
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border p-4 transition-colors sm:flex-row sm:items-start sm:gap-4",
        uploaded
          ? "border-leaf/40 bg-mint/20"
          : "border-sand bg-warm/40",
        compact && "p-3"
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "text-[13.5px] font-semibold text-forest",
              compact && "text-[13px]"
            )}
          >
            {requirement.label}
          </span>
          {requirement.required ? (
            <span className="rounded-full bg-gold/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7a6221]">
              Required
            </span>
          ) : (
            <span className="rounded-full bg-warm px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-stone">
              Optional
            </span>
          )}
        </div>
        <p className="inline-flex items-start gap-1.5 text-[12px] leading-[1.55] text-stone">
          <Info
            className="mt-0.5 h-3.5 w-3.5 flex-none text-mid"
            aria-hidden
          />
          <span>{requirement.rationale}</span>
        </p>
        {uploaded && (
          <p className="mt-1 flex items-center gap-2 text-[11.5px] text-leaf">
            <Check className="h-3.5 w-3.5" />
            <span className="truncate">
              {value?.fileName} · will show <strong>In review</strong>{" "}
              until admin verifies.
            </span>
          </p>
        )}
        {requirement.expiryHint && uploaded && (
          <label className="mt-1 flex items-center gap-2 text-[11.5px] text-stone">
            <span className="whitespace-nowrap">Expiry</span>
            <input
              type="date"
              className="h-8 rounded-md border border-sand bg-cream px-2 text-[12px] text-forest focus:border-gold focus:outline-none"
              value={value?.expiresAt?.slice(0, 10) ?? ""}
              onChange={(e) => {
                const base: DocumentDraft = value ?? {
                  kind: requirement.kind,
                };
                onChange({
                  ...base,
                  expiresAt: e.target.value
                    ? new Date(e.target.value).toISOString()
                    : undefined,
                });
              }}
            />
            <span className="text-[11px] text-stone">
              ({requirement.expiryHint})
            </span>
          </label>
        )}
      </div>

      <div className="flex items-center gap-2 sm:flex-col sm:items-end">
        <input
          ref={inputRef}
          type="file"
          accept="image/*,application/pdf"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            if (inputRef.current) inputRef.current.value = "";
          }}
        />
        <Button
          type="button"
          size="sm"
          variant={uploaded ? "subtle" : "primary"}
          className="!gap-1.5"
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="h-3.5 w-3.5" />
          {uploaded ? "Replace" : "Upload"}
        </Button>
        {uploaded && (
          <button
            type="button"
            onClick={clear}
            aria-label={`Remove ${requirement.label}`}
            className="grid h-8 w-8 place-items-center rounded-md border border-sand bg-cream text-stone hover:border-danger/50 hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Renders a full list of DocumentRequirement, auto-wires `value`/`onChange`
 * against the shared `documents: DocumentDraft[]` array on a draft.
 */
export function DocUploadList({
  requirements,
  documents,
  onChange,
  compact,
}: {
  requirements: DocumentRequirement[];
  documents: DocumentDraft[];
  onChange: (next: DocumentDraft[]) => void;
  compact?: boolean;
}) {
  const findIdx = (k: DocumentDraft["kind"]) =>
    documents.findIndex((d) => d.kind === k);

  return (
    <ul className="flex flex-col gap-3">
      {requirements.map((r) => {
        const idx = findIdx(r.kind);
        const value = idx >= 0 ? documents[idx] : undefined;
        return (
          <li key={r.kind}>
            <DocUploadRow
              requirement={r}
              value={value}
              compact={compact}
              onChange={(next) => {
                const copy = [...documents];
                const existingIdx = findIdx(r.kind);
                if (!next && existingIdx >= 0) {
                  copy.splice(existingIdx, 1);
                } else if (next) {
                  if (existingIdx >= 0) copy[existingIdx] = next;
                  else copy.push(next);
                }
                onChange(copy);
              }}
            />
          </li>
        );
      })}
    </ul>
  );
}
