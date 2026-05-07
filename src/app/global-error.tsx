"use client";

import { BrandedError } from "@/components/system/branded-error";
import { cormorant, outfit } from "./fonts";
import "./globals.css";

/**
 * Last-ditch error boundary — catches errors in the root layout itself.
 * Must render its own <html> and <body>.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-cream font-sans text-body">
        <BrandedError error={error} reset={reset} />
      </body>
    </html>
  );
}
