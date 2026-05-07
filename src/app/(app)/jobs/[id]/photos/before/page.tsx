"use client";

import { notFound, useParams } from "next/navigation";
import { findJobById } from "@/lib/mock/jobs";
import { PhotoEvidenceWorkspace } from "@/components/jobs/photo-evidence-workspace";

export default function BeforePhotosPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  if (!id) return null;
  const job = findJobById(id);
  if (!job) notFound();
  return <PhotoEvidenceWorkspace job={job} kind="before" />;
}
