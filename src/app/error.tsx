"use client";

import { BrandedError } from "@/components/system/branded-error";

export default function AppErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <BrandedError error={error} reset={reset} />;
}
