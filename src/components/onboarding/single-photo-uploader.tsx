"use client";

import * as React from "react";
import Image from "next/image";
import { Camera, Trash2, Upload } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";

/**
 * Single-image uploader used for profile photo, org logo, etc.
 * Stores a blob:// URL so the preview survives the page transition
 * but doesn't attempt to re-hydrate across hard refreshes.
 */
export function SinglePhotoUploader({
  value,
  onChange,
  label = "Upload photo",
  hint,
  shape = "circle",
  size = 96,
}: {
  value?: string;
  onChange: (next?: string) => void;
  label?: string;
  hint?: string;
  shape?: "circle" | "square";
  size?: number;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const onFile = (file: File) => {
    if (value?.startsWith("blob:")) URL.revokeObjectURL(value);
    onChange(URL.createObjectURL(file));
  };

  return (
    <div className="flex items-center gap-4">
      <div
        className={cn(
          "relative flex-none overflow-hidden border border-sand bg-warm",
          shape === "circle" ? "rounded-full" : "rounded-lg"
        )}
        style={{ width: size, height: size }}
      >
        {value ? (
          <Image
            src={value}
            alt="Uploaded preview"
            fill
            sizes={`${size}px`}
            className="object-cover"
            unoptimized={value.startsWith("blob:")}
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-mid">
            <Camera className="h-6 w-6" />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
            if (inputRef.current) inputRef.current.value = "";
          }}
        />
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={value ? "subtle" : "primary"}
            className="!gap-1.5"
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            {value ? "Replace" : label}
          </Button>
          {value && (
            <button
              type="button"
              onClick={() => {
                if (value.startsWith("blob:")) URL.revokeObjectURL(value);
                onChange(undefined);
              }}
              aria-label="Remove photo"
              className="grid h-8 w-8 place-items-center rounded-md border border-sand bg-cream text-stone hover:border-danger/50 hover:text-danger"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {hint && (
          <p className="max-w-[22rem] text-[11.5px] leading-[1.55] text-stone">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
