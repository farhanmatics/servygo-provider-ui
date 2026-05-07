"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, MapPin, Timer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import type { Job, JobPhoto, JobPhotoKind } from "@/lib/mock/types";
import { jobPhotos, saveJobPhotos } from "@/lib/mock/jobs";

type Props = {
  job: Job;
  kind: JobPhotoKind;
  /** Minimum photos required before the user can save. */
  minimum?: number;
};

const MIN_DEFAULT = 2;
const MAX = 8;

/**
 * Shared workspace for before / after evidence photos (FR-7.5 / FR-7.6).
 * Captures a timestamp + mock GPS label per photo so the compliance review
 * later has something to hang its hat on (FR-7.7 EXIF preservation lands
 * when we ship real uploads).
 */
export function PhotoEvidenceWorkspace({ job, kind, minimum = MIN_DEFAULT }: Props) {
  const router = useRouter();
  const [photos, setPhotos] = React.useState<JobPhoto[]>(() =>
    jobPhotos(job, kind)
  );
  const [dragOver, setDragOver] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const title = kind === "before" ? "Before photos" : "After photos";
  const caption =
    kind === "before"
      ? "Capture the condition of the site before you start. These protect you against disputes and support completion evidence (FR-7.5)."
      : "Document the finished work. Customers see these attached to your completion receipt (FR-7.6).";

  function addFiles(list: FileList | File[]) {
    const incoming = Array.from(list).filter((f) =>
      f.type.startsWith("image/")
    );
    if (incoming.length === 0) return;
    const remaining = Math.max(0, MAX - photos.length);
    const picked = incoming.slice(0, remaining);
    const next: JobPhoto[] = [
      ...photos,
      ...picked.map<JobPhoto>((f) => ({
        id: `photo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        kind,
        url: URL.createObjectURL(f),
        capturedAt: new Date().toISOString(),
        lat: job.location.lat + (Math.random() - 0.5) * 0.0004,
        lng: job.location.lng + (Math.random() - 0.5) * 0.0004,
        locationLabel: `${job.location.addressLine}, ${job.location.city}`,
      })),
    ];
    setPhotos(next);
  }

  function remove(id: string) {
    const gone = photos.find((p) => p.id === id);
    if (gone?.url.startsWith("blob:")) URL.revokeObjectURL(gone.url);
    setPhotos(photos.filter((p) => p.id !== id));
  }

  function save() {
    saveJobPhotos(job.id, kind, photos);
    toast({
      tone: "success",
      title: `${title} saved`,
      description: `${photos.length} photo${photos.length === 1 ? "" : "s"} attached to the job.`,
    });
    router.push(`/jobs/${job.id}/track`);
    router.refresh();
  }

  const canSave = photos.length >= minimum;
  const canAdd = photos.length < MAX;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mid">
            {job.title} · {kind === "before" ? "Before" : "After"}
          </p>
          <h2 className="mt-1 font-serif text-[clamp(1.5rem,2.5vw,2rem)] text-forest">
            {title}
          </h2>
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-stone">
            {caption}
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href={`/jobs/${job.id}/track`}>Back to cockpit</Link>
        </Button>
      </header>

      <Card className="p-5">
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
          className={`rounded-xl border border-dashed p-5 transition-colors ${
            dragOver
              ? "border-gold bg-warm/70"
              : "border-sand bg-warm/30 hover:border-mid"
          }`}
        >
          {photos.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-6 text-center text-stone">
              <Camera className="h-6 w-6" />
              <p className="text-sm">
                Drag &amp; drop, or click Add photos to capture from your
                device.
              </p>
              <p className="text-[11.5px]">
                Minimum {minimum} · max {MAX}. Timestamp and site location
                are stamped automatically.
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {photos.map((p) => (
                <li
                  key={p.id}
                  className="overflow-hidden rounded-xl border border-sand bg-cream"
                >
                  <div className="relative aspect-[4/3] w-full">
                    <Image
                      src={p.url}
                      alt={`${kind} photo`}
                      fill
                      sizes="(min-width: 1024px) 20vw, 45vw"
                      className="object-cover"
                      unoptimized={p.url.startsWith("blob:")}
                    />
                    <button
                      type="button"
                      onClick={() => remove(p.id)}
                      aria-label="Remove photo"
                      className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-ink/80 text-cream shadow-md hover:bg-forest"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="space-y-1 px-3 py-2.5 text-[11px] text-stone">
                    <p className="flex items-center gap-1 text-forest">
                      <Timer className="h-3 w-3" />
                      {formatTime(p.capturedAt)}
                    </p>
                    <p className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {p.lat?.toFixed(4)}, {p.lng?.toFixed(4)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
              disabled={!canAdd}
            >
              <Camera className="h-4 w-4" />
              Add photos
            </Button>
            <p className="text-[11.5px] text-stone">
              {photos.length} / {MAX}
              {canSave ? null : ` · at least ${minimum} required`}
            </p>
          </div>

          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              if (inputRef.current) inputRef.current.value = "";
            }}
          />
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button asChild variant="outline">
          <Link href={`/jobs/${job.id}/track`}>Cancel</Link>
        </Button>
        <Button variant="primary" onClick={save} disabled={!canSave}>
          Save {photos.length} photo{photos.length === 1 ? "" : "s"}
        </Button>
      </div>
    </div>
  );
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}
