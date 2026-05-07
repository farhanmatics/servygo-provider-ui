"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, FileWarning } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { firstExpiredDocument } from "@/lib/mock/documents";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";

/**
 * Compliance / platform suspension hub (plan §15.7, FR-12.3).
 * Distinct from the verification waiting room — links remediation paths.
 */
export default function SuspendedPage() {
  const { user, persona } = useAuth();

  if (!user || !persona) {
    return (
      <p className="text-stone">
        Sign in to view suspension details.
      </p>
    );
  }

  const expired = firstExpiredDocument(persona, user.id);
  const platformSuspended = user.activationStatus === "suspended";

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <header className="flex flex-col gap-2">
        <Eyebrow tone="gold">Account status</Eyebrow>
        <SerifHeading as="h1" className="text-[clamp(1.75rem,3vw,2.25rem)]">
          Action needed on your{" "}
          <em className="text-gold italic">account</em>
        </SerifHeading>
        <p className="text-[14px] leading-relaxed text-stone">
          Some features may be limited until compliance or Trust &amp; Safety
          clears the items below.
        </p>
      </header>

      {platformSuspended ? (
        <Card className="border-danger/30 bg-danger/10">
          <CardHeader className="flex flex-row items-start gap-3 space-y-0">
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-none text-[#8c1028]" />
            <div>
              <CardTitle className="text-lg text-[#8c1028]">
                Platform suspension
              </CardTitle>
              <p className="mt-2 text-[14px] leading-relaxed text-[#6b0d20]">
                {user.activationNote ??
                  "Your account is suspended. Contact support for next steps and timelines."}
              </p>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <Button asChild variant="subtle" className="!gap-2">
              <a href="mailto:support@servygo.ca">
                Email support
                <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {expired ? (
        <Card className="border-sand">
          <CardHeader className="flex flex-row items-start gap-3 space-y-0">
            <FileWarning className="mt-0.5 h-5 w-5 flex-none text-[#8c1028]" />
            <div>
              <CardTitle className="text-lg">Expired document</CardTitle>
              <p className="mt-2 text-[14px] leading-relaxed text-stone">
                <strong>{expired.label}</strong> is past its expiry date.
                Renew it to lift compliance holds on new offers and payouts.
              </p>
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 pt-0">
            <Button asChild variant="primary" className="!gap-2">
              <Link
                href={
                  expired.ownerId === user.id
                    ? `/documents/${expired.id}/replace`
                    : `/documents/${expired.id}`
                }
              >
                {expired.ownerId === user.id ? "Replace document" : "View document"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="subtle">
              <Link href="/compliance/alerts">Expiry alerts</Link>
            </Button>
          </CardContent>
        </Card>
      ) : !platformSuspended ? (
        <Card>
          <CardContent className="py-8 text-center text-[14px] text-stone">
            No active suspension or expired documents detected in the mock
            dataset. If you were sent here by mistake, return to the dashboard.
          </CardContent>
        </Card>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="subtle">
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
        <Button asChild variant="subtle">
          <Link href="/help">Help center</Link>
        </Button>
      </div>
    </div>
  );
}
