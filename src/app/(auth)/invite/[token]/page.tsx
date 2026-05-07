"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Building2, HardHat } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/lib/auth/auth-provider";
import { SEED_INVITES } from "@/lib/mock";
import type { WorkerInvite } from "@/lib/auth/types";

export default function InviteRedeemPage() {
  const router = useRouter();
  const params = useParams<{ token: string }>();
  const { acceptInvite } = useAuth();

  const token = params?.token ?? "";
  const invite: WorkerInvite | undefined = React.useMemo(
    () => SEED_INVITES.find((i) => i.token === token),
    [token]
  );

  const [firstName, setFirstName] = React.useState(invite?.firstName ?? "");
  const [lastName, setLastName] = React.useState(invite?.lastName ?? "");
  const [phone, setPhone] = React.useState("");
  const [accepted, setAccepted] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [loading, setLoading] = React.useState(false);

  if (!invite) {
    return (
      <AuthCard
        eyebrow="Invite"
        title={
          <>
            That invite isn&apos;t <em className="text-gold italic">valid</em>.
          </>
        }
        description="It may have expired or been rescinded. Ask your company admin to send a fresh invite."
        footer={
          <Link
            href="/login"
            className="font-semibold text-forest underline-offset-4 hover:underline"
          >
            Back to sign in
          </Link>
        }
      >
        <p className="rounded-md border border-sand bg-warm/40 p-4 text-[13px] text-stone">
          No invite matched the code <code>{token || "(blank)"}</code>.
        </p>
      </AuthCard>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!firstName.trim()) next.firstName = "Required";
    if (!lastName.trim()) next.lastName = "Required";
    if (!phone.trim()) next.phone = "Required";
    if (!accepted) next.accepted = "Please accept to continue";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    if (!invite) return;

    setLoading(true);
    try {
      await acceptInvite({
        invite,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        channel: "email",
      });
      router.push(
        `/verify?to=${encodeURIComponent(invite.invitedEmail)}&via=email&purpose=invite`
      );
    } catch (err) {
      setErrors({
        root: err instanceof Error ? err.message : "Something went wrong.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      eyebrow="Team invite"
      title={
        <>
          You&apos;ve been invited to <em className="text-gold italic">{invite.organizationName}</em>
        </>
      }
      description={
        <>
          <Building2 className="mr-1 inline h-4 w-4 text-mid" />
          {invite.organizationName} ·{" "}
          <HardHat className="mx-1 inline h-4 w-4 text-mid" />
          {invite.title ?? "Team member"}
        </>
      }
      footer={
        <span>
          Wrong invite?{" "}
          <Link
            href="/invite"
            className="font-semibold text-forest underline-offset-4 hover:underline"
          >
            Try another code
          </Link>
        </span>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        <div className="rounded-xl border border-sand/70 bg-warm/40 p-4">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-stone">
            Invited email
          </p>
          <p className="mt-1 font-semibold text-forest">{invite.invitedEmail}</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="First name" error={errors.firstName}>
            <Input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              invalid={!!errors.firstName}
            />
          </Field>
          <Field label="Last name" error={errors.lastName}>
            <Input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              invalid={!!errors.lastName}
            />
          </Field>
        </div>
        <Field
          label="Mobile phone"
          error={errors.phone}
          hint="Used for shift notifications and safety alerts."
        >
          <Input
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            invalid={!!errors.phone}
          />
        </Field>
        <label className="flex items-start gap-3 rounded-md border border-sand/70 bg-warm/40 p-3">
          <Checkbox
            checked={accepted}
            onChange={(e) => setAccepted(e.currentTarget.checked)}
          />
          <span className="text-[12.5px] leading-[1.55] text-body">
            I agree to the{" "}
            <Link href="/legal/terms" className="underline">
              Terms of Service
            </Link>{" "}
            and understand that my identity may be verified.
          </span>
        </label>
        {errors.accepted && (
          <p className="-mt-3 text-[12px] text-danger">{errors.accepted}</p>
        )}
        {errors.root && (
          <p
            role="alert"
            className="rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-[12.5px] text-danger"
          >
            {errors.root}
          </p>
        )}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Accepting…" : "Accept invite & send code"}
        </Button>
      </form>
    </AuthCard>
  );
}
