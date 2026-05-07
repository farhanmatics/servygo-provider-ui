"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  FileCheck2,
  MapPin,
  ShieldCheck,
  UserCircle2,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { categoryLabel } from "@/components/onboarding/service-chip-group";
import {
  canSubmit,
  stepsFor,
} from "@/lib/onboarding/steps";
import { useIndividualRegistration } from "@/lib/onboarding/registration-provider";

export default function IndividualReviewStep() {
  const router = useRouter();
  const { draft, submit } = useIndividualRegistration();
  const ready = canSubmit("individual", draft);
  const steps = stepsFor("individual");

  const handleSubmit = () => {
    submit();
    toast({
      title: "Profile sent for verification",
      description:
        "You'll stay in read-only Inactive mode until admin approves your documents.",
      tone: "success",
    });
    router.push("/pending-verification");
  };

  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <header>
        <h2 className="text-[20px] font-semibold text-forest">
          Step 6 · Review &amp; submit
        </h2>
        <p className="mt-1 text-[13px] text-stone">
          Take one last look. You can edit any section before you submit —
          we lock everything down once it&apos;s with our verification team.
        </p>
      </header>

      {!ready && (
        <div className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/15 p-4 text-[13px]">
          <AlertTriangle className="mt-0.5 h-4 w-4 flex-none text-[#7a5a00]" />
          <div className="flex-1">
            <p className="font-semibold text-[#7a5a00]">
              A few required steps are still incomplete.
            </p>
            <ul className="mt-1 list-inside list-disc text-[12.5px] text-stone">
              {steps
                .filter((s) => s.required && s.id !== "review")
                .filter((s) => !s.complete(draft))
                .map((s) => (
                  <li key={s.id}>
                    <Link
                      href={s.href}
                      className="font-semibold text-forest hover:text-gold"
                    >
                      {s.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      )}

      <SummarySection
        icon={<UserCircle2 className="h-4 w-4" />}
        title="Profile"
        href="/onboarding/individual/profile"
      >
        {draft.profile?.firstName || draft.profile?.lastName ? (
          <p className="text-[13px] text-forest">
            <span className="font-semibold">
              {draft.profile.firstName} {draft.profile.lastName}
            </span>
            {draft.profile.pronouns && (
              <span className="ml-1.5 text-stone">
                ({draft.profile.pronouns})
              </span>
            )}
          </p>
        ) : (
          <Empty />
        )}
        {draft.profile?.headline && (
          <p className="mt-1 text-[12.5px] italic text-stone">
            &ldquo;{draft.profile.headline}&rdquo;
          </p>
        )}
      </SummarySection>

      <SummarySection
        icon={<Wrench className="h-4 w-4" />}
        title="Services"
        href="/onboarding/individual/services"
      >
        {draft.services?.categories?.length ? (
          <div className="flex flex-wrap gap-1.5">
            {draft.services.categories.map((c) => (
              <Badge key={c} tone="gold">
                {categoryLabel(c)}
              </Badge>
            ))}
            {typeof draft.services.yearsExperience === "number" && (
              <span className="text-[12.5px] text-stone">
                · {draft.services.yearsExperience} yrs experience
              </span>
            )}
          </div>
        ) : (
          <Empty />
        )}
      </SummarySection>

      <SummarySection
        icon={<MapPin className="h-4 w-4" />}
        title="Coverage"
        href="/onboarding/individual/coverage"
      >
        {draft.coverage?.city ? (
          <p className="text-[13px] text-forest">
            {draft.coverage.city}
            {draft.coverage.region && `, ${draft.coverage.region}`}{" "}
            {draft.coverage.postalCode && (
              <span className="text-stone">({draft.coverage.postalCode})</span>
            )}{" "}
            · {draft.coverage.radiusKm ?? 15} km radius
          </p>
        ) : (
          <Empty />
        )}
      </SummarySection>

      <SummarySection
        icon={<FileCheck2 className="h-4 w-4" />}
        title="Documents"
        href="/onboarding/individual/documents"
      >
        {(draft.documents ?? []).length ? (
          <ul className="space-y-1 text-[12.5px] text-stone">
            {draft.documents!.map((d) => (
              <li key={d.kind}>
                <Check className="mr-1 inline-block h-3.5 w-3.5 text-leaf" />
                <span className="text-forest">{d.kind}</span>{" "}
                {d.fileName && (
                  <span className="text-stone">({d.fileName})</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <Empty />
        )}
      </SummarySection>

      <SummarySection
        icon={<ShieldCheck className="h-4 w-4" />}
        title="Payout"
        href="/onboarding/individual/payout"
      >
        {draft.payout?.skipped ? (
          <p className="text-[13px] text-stone">
            Skipped for now — add later from Settings.
          </p>
        ) : draft.payout?.accountLast4 ? (
          <p className="text-[13px] text-forest">
            {draft.payout.accountHolderName}{" "}
            <span className="text-stone">
              · ending in {draft.payout.accountLast4}
            </span>
          </p>
        ) : (
          <Empty />
        )}
      </SummarySection>

      <div className="mt-2 flex flex-col gap-3 rounded-xl border border-leaf/40 bg-mint/20 p-4 text-[13px] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-forest">
          Ready? We&apos;ll flip your account to{" "}
          <strong>Pending verification</strong> while our admin team
          reviews every document.
        </p>
        <Button
          type="button"
          variant="primary"
          size="md"
          disabled={!ready}
          onClick={handleSubmit}
        >
          Submit for verification
        </Button>
      </div>
    </Card>
  );
}

function Empty() {
  return <p className="text-[12.5px] text-stone">Nothing added yet.</p>;
}

function SummarySection({
  icon,
  title,
  href,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-sand bg-cream/60 p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-stone">
          {icon}
          {title}
        </span>
        <Link
          href={href}
          className="text-[12px] font-semibold text-gold hover:text-gilt"
        >
          Edit
        </Link>
      </div>
      {children}
    </div>
  );
}
