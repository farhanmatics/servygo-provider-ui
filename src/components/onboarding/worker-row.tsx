"use client";

import * as React from "react";
import { ChevronDown, ChevronUp, Trash2, UserCircle2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import {
  REQUIRED_WORKER_DOCS,
  WORKER_DOC_CATALOG,
} from "@/lib/onboarding/documents";
import type { OrgWorkerDraft } from "@/lib/onboarding/types";
import { DocUploadList } from "./doc-upload-row";

/**
 * Inline row for the Organization onboarding's "seed workers" step.
 *
 * Each row captures basic identity plus the per-worker documents the
 * organisation is responsible for providing. Workers stay invited and
 * inactive until the admin uploads the required docs AND Servygo admin
 * verifies them.
 */

type Props = {
  value: OrgWorkerDraft;
  onChange: (next: OrgWorkerDraft) => void;
  onRemove: () => void;
  defaultOpen?: boolean;
};

export function WorkerRow({ value, onChange, onRemove, defaultOpen }: Props) {
  const [open, setOpen] = React.useState(!!defaultOpen);

  const patch = (p: Partial<OrgWorkerDraft>) => onChange({ ...value, ...p });

  const uploadedDocCount = (value.documents ?? []).length;
  const requiredDocCount = REQUIRED_WORKER_DOCS.length;
  const baselineMet = REQUIRED_WORKER_DOCS.every((k) =>
    (value.documents ?? []).some((d) => d.kind === k)
  );
  const hasIdentity = !!value.firstName && !!value.lastName && !!value.email;
  const rowComplete = hasIdentity && baselineMet;

  return (
    <div
      className={cn(
        "rounded-xl border bg-cream transition-colors",
        rowComplete ? "border-leaf/40" : "border-sand"
      )}
    >
      {/* Summary bar — identity + docs badge. */}
      <div className="flex items-center gap-3 p-4">
        <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-warm text-mid">
          <UserCircle2 className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-semibold text-forest">
            {value.firstName || value.lastName
              ? `${value.firstName ?? ""} ${value.lastName ?? ""}`.trim()
              : "New worker"}
            {value.title && (
              <span className="ml-1.5 font-normal text-stone">
                · {value.title}
              </span>
            )}
          </p>
          <p className="truncate text-[11.5px] text-stone">
            {value.email || "Add email to send the invite"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "rounded-full border px-2 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em]",
              baselineMet
                ? "border-leaf/40 bg-mint/30 text-leaf"
                : "border-sand bg-warm text-stone"
            )}
            title="Documents uploaded / required"
          >
            {uploadedDocCount}/{requiredDocCount} docs
          </span>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Collapse worker" : "Expand worker"}
            className="grid h-8 w-8 place-items-center rounded-md border border-sand bg-cream text-stone hover:border-mid"
          >
            {open ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove worker"
            className="grid h-8 w-8 place-items-center rounded-md border border-sand bg-cream text-stone hover:border-danger/50 hover:text-danger"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {open && (
        <div className="flex flex-col gap-5 border-t border-sand/60 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="First name" required>
              <Input
                value={value.firstName ?? ""}
                onChange={(e) => patch({ firstName: e.target.value })}
                placeholder="Priya"
              />
            </Field>
            <Field label="Last name" required>
              <Input
                value={value.lastName ?? ""}
                onChange={(e) => patch({ lastName: e.target.value })}
                placeholder="Ramesh"
              />
            </Field>
            <Field label="Email" required>
              <Input
                type="email"
                value={value.email ?? ""}
                onChange={(e) => patch({ email: e.target.value })}
                placeholder="priya@example.com"
              />
            </Field>
            <Field label="Phone" hint="Used for OTP when they accept">
              <Input
                type="tel"
                value={value.phone ?? ""}
                onChange={(e) => patch({ phone: e.target.value })}
                placeholder="(306) 555-0188"
              />
            </Field>
            <Field
              label="Role / title"
              hint="Shown on the worker's dashboard"
              className="sm:col-span-2"
            >
              <Input
                value={value.title ?? ""}
                onChange={(e) => patch({ title: e.target.value })}
                placeholder="Lead cleaner"
              />
            </Field>
            <Field
              label="Invite note (optional)"
              hint="Added to the invite email"
              className="sm:col-span-2"
            >
              <Input
                value={value.note ?? ""}
                onChange={(e) => patch({ note: e.target.value })}
                placeholder="Welcome to the team, Priya!"
              />
            </Field>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-sand bg-warm/40 p-4">
            <div>
              <p className="text-[13px] font-semibold text-forest">
                Worker documents
              </p>
              <p className="mt-0.5 text-[12px] leading-[1.55] text-stone">
                The organisation is responsible for uploading each
                worker&apos;s ID and background check. Servygo admin
                reviews them before the worker can take any jobs —
                they&apos;ll show as <strong>inactive</strong> until
                verification completes.
              </p>
            </div>
            <DocUploadList
              requirements={WORKER_DOC_CATALOG}
              documents={value.documents ?? []}
              onChange={(docs) => patch({ documents: docs })}
              compact
            />
          </div>

          <div className="flex items-center justify-end">
            <Button
              type="button"
              size="sm"
              variant="subtle"
              onClick={() => setOpen(false)}
            >
              Collapse
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
