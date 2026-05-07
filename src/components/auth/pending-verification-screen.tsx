"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/brand/eyebrow";
import { SerifHeading } from "@/components/brand/serif-heading";
import { useAuth } from "@/lib/auth/auth-provider";

/**
 * Shared waiting-room UI for plan §2.21 and §15.6 (`/pending-verification`).
 */
export function PendingVerificationScreen() {
  const router = useRouter();
  const { user, setActivationStatus } = useAuth();

  if (!user) return null;

  const showDev =
    process.env.NEXT_PUBLIC_ENABLE_DEV_TOOLS === "1" ||
    process.env.NODE_ENV !== "production";

  const persona = user.persona;
  const status = user.activationStatus ?? "pending-verification";

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <Eyebrow>Verification · {statusLabel(status)}</Eyebrow>
        <SerifHeading as="h1" className="text-[clamp(2rem,3.5vw,2.75rem)]">
          {status === "active" ? (
            <>
              You&apos;re <em className="text-gold italic">in</em>.
            </>
          ) : status === "rejected" ? (
            <>
              We need a couple of <em className="text-gold italic">fixes</em>.
            </>
          ) : (
            <>
              Thanks, {user.firstName}. We&apos;re{" "}
              <em className="text-gold italic">reviewing</em> your documents.
            </>
          )}
        </SerifHeading>
        <p className="max-w-prose text-[14.5px] leading-[1.65] text-stone">
          {status === "rejected"
            ? "Our admin team flagged something that needs another look. Details below — fix and resubmit."
            : "Our admin team manually reviews every submission. You'll stay in read-only Inactive mode until we give the green light — usually within 1–2 business days."}
        </p>
      </header>

      <Card className="flex flex-col gap-6 p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <StatusIcon status={status} />
          <div className="flex-1">
            <p className="text-[15px] font-semibold text-forest">
              Account status:{" "}
              <Badge
                tone={
                  status === "active"
                    ? "success"
                    : status === "rejected"
                      ? "danger"
                      : "warning"
                }
              >
                {statusLabel(status)}
              </Badge>
            </p>
            {user.activationNote && (
              <p className="mt-2 rounded-lg border border-danger/30 bg-danger/10 p-3 text-[13px] text-[#8c1028]">
                <strong>Admin note:</strong> {user.activationNote}
              </p>
            )}
            <p className="mt-2 text-[13px] leading-[1.6] text-stone">
              {status === "pending-verification" &&
                "We compare every document against the business registry and run background checks. No action required from you right now — we'll email when we're done."}
              {status === "active" &&
                "Everything checked out. Jobs, bids, and payouts are unlocked. Welcome aboard."}
              {status === "rejected" &&
                "Please address the admin note above and resubmit. Your draft is saved — edit the affected step and submit again."}
            </p>
          </div>
        </div>

        <ol className="flex flex-col gap-3">
          <TimelineItem
            icon={<CheckCircle2 className="h-4 w-4" />}
            state="done"
            title="Submitted for review"
            detail="Your documents are queued with our verification team."
          />
          <TimelineItem
            icon={<FileCheck2 className="h-4 w-4" />}
            state={
              status === "pending-verification"
                ? "current"
                : status === "active" || status === "rejected"
                  ? "done"
                  : "todo"
            }
            title={
              persona === "company"
                ? "Admin reviews org + worker documents"
                : "Admin reviews your documents"
            }
            detail={
              persona === "company"
                ? "Org files (licence, insurance, WSIB) and every worker you seeded get checked."
                : "Photo ID, licence, and criminal check get cross-referenced with our partners."
            }
          />
          <TimelineItem
            icon={<Sparkles className="h-4 w-4" />}
            state={status === "active" ? "done" : "todo"}
            title="Account activated"
            detail="You can take jobs, bid, and get paid. An email confirms the switch."
          />
        </ol>

        <div className="flex flex-col gap-3 border-t border-sand/60 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12.5px] text-stone">
            Expected turnaround: <strong>1–2 business days</strong>. Reach out
            to{" "}
            <a
              href="mailto:support@servygo.ca"
              className="font-semibold text-gold hover:text-gilt"
            >
              support@servygo.ca
            </a>{" "}
            if you need a rush.
          </p>
          <Button
            asChild
            variant={status === "active" ? "primary" : "subtle"}
            size="md"
            className="!gap-2"
          >
            <Link href="/dashboard">
              Go to dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </Card>

      {showDev && (
        <Card className="flex flex-col gap-3 border-dashed border-gold/40 bg-gold/5 p-5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-gold/20 px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7a6221]">
              Dev-only
            </span>
            <p className="text-[13px] font-semibold text-forest">
              Simulate admin decision
            </p>
          </div>
          <p className="text-[12.5px] leading-[1.55] text-stone">
            These buttons exist only in mock mode so the rest of the demo stays
            walkable without an admin console.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="primary"
              className="!gap-1.5"
              onClick={() => {
                setActivationStatus("active");
                router.push("/dashboard");
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Approve &amp; activate
            </Button>
            <Button
              type="button"
              size="sm"
              variant="danger"
              className="!gap-1.5"
              onClick={() =>
                setActivationStatus(
                  "rejected",
                  "Government ID is blurry — please upload a clearer copy."
                )
              }
            >
              <XCircle className="h-3.5 w-3.5" />
              Reject with note
            </Button>
            <Button
              type="button"
              size="sm"
              variant="subtle"
              onClick={() => setActivationStatus("pending-verification")}
            >
              Reset to pending
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

function StatusIcon({ status }: { status: string }) {
  const cls = "grid h-12 w-12 flex-none place-items-center rounded-full";
  if (status === "active") {
    return (
      <span className={`${cls} bg-mint text-[#2f5c12]`}>
        <CheckCircle2 className="h-6 w-6" />
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className={`${cls} bg-danger/15 text-[#8c1028]`}>
        <XCircle className="h-6 w-6" />
      </span>
    );
  }
  return (
    <span className={`${cls} bg-warning/20 text-[#7a5a00]`}>
      <Clock className="h-6 w-6" />
    </span>
  );
}

function statusLabel(status: string) {
  switch (status) {
    case "active":
      return "Active";
    case "rejected":
      return "Needs attention";
    case "suspended":
      return "Suspended";
    default:
      return "Pending verification";
  }
}

function TimelineItem({
  icon,
  state,
  title,
  detail,
}: {
  icon: React.ReactNode;
  state: "done" | "current" | "todo";
  title: string;
  detail: string;
}) {
  return (
    <li className="flex items-start gap-3 rounded-xl border border-sand bg-warm/40 p-4">
      <span
        className={
          "mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-full " +
          (state === "done"
            ? "bg-leaf text-cream"
            : state === "current"
              ? "bg-gold text-ink animate-pulse"
              : "bg-warm text-mid")
        }
        aria-hidden
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] font-semibold text-forest">{title}</p>
        <p className="mt-0.5 text-[12.5px] leading-[1.55] text-stone">
          {detail}
        </p>
      </div>
    </li>
  );
}
