"use client";

import * as React from "react";
import Image from "next/image";
import { Camera, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Props = {
  value: string[];
  onChange: (next: string[]) => void;
  max?: number;
  className?: string;
  label?: string;
  hint?: string;
};

/**
 * Mock photo uploader. We never actually ship bytes anywhere — files become
 * object URLs so the rest of the UI can render thumbnails during the
 * mock-up phase (job evidence, onboarding, profile, etc.).
 */
export function PhotoUploader({
  value,
  onChange,
  max = 6,
  className,
  label = "Add photos",
  hint,
}: Props) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = React.useState(false);

  const addFiles = (files: FileList | File[]) => {
    const incoming = Array.from(files).filter((f) =>
      f.type.startsWith("image/")
    );
    if (incoming.length === 0) return;
    const remaining = Math.max(0, max - value.length);
    const next = [
      ...value,
      ...incoming.slice(0, remaining).map((f) => URL.createObjectURL(f)),
    ];
    onChange(next);
  };

  const remove = (idx: number) => {
    const next = [...value];
    const [gone] = next.splice(idx, 1);
    if (gone?.startsWith("blob:")) URL.revokeObjectURL(gone);
    onChange(next);
  };

  const canAdd = value.length < max;

  return (
    <div className={cn("space-y-2", className)}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "rounded-xl border border-dashed p-4 transition-colors",
          dragOver
            ? "border-gold bg-warm/70"
            : "border-sand bg-warm/30 hover:border-mid"
        )}
      >
        <ul className="flex flex-wrap gap-3">
          {value.map((src, idx) => (
            <li key={src + idx} className="relative h-24 w-24">
              <Image
                src={src}
                alt={`Photo ${idx + 1}`}
                fill
                sizes="96px"
                className="rounded-lg border border-sand object-cover"
                unoptimized={src.startsWith("blob:")}
              />
              <button
                type="button"
                onClick={() => remove(idx)}
                aria-label={`Remove photo ${idx + 1}`}
                className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-ink text-cream shadow-md hover:bg-forest"
              >
                <X className="h-3 w-3" />
              </button>
            </li>
          ))}
          {canAdd && (
            <li>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                aria-label={label}
                className="grid h-24 w-24 place-items-center rounded-lg border border-dashed border-sand text-mid transition-colors hover:border-gold hover:bg-cream"
              >
                <span className="flex flex-col items-center gap-1">
                  <Plus className="h-4 w-4" />
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em]">
                    Add
                  </span>
                </span>
              </button>
            </li>
          )}
        </ul>

        {value.length === 0 && (
          <div className="mt-2 flex items-center gap-2 text-[12px] text-stone">
            <Camera className="h-3.5 w-3.5" /> Drag &amp; drop or click Add to
            attach up to {max} photos.
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          if (inputRef.current) inputRef.current.value = "";
        }}
      />

      <div className="flex items-center justify-between text-[11.5px] text-stone">
        {hint ? <span>{hint}</span> : <span />}
        <span>
          {value.length} / {max}
        </span>
      </div>
    </div>
  );
}
