"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, UserRound } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils/cn";
import { useAuth } from "@/lib/auth/auth-provider";

type Persona = "individual" | "company";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [persona, setPersona] = React.useState<Persona>("individual");
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [orgName, setOrgName] = React.useState("");
  const [accepted, setAccepted] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [loading, setLoading] = React.useState(false);

  function validate() {
    const next: Record<string, string> = {};
    if (!firstName.trim()) next.firstName = "Required";
    if (!lastName.trim()) next.lastName = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email";
    if (!phone.trim()) next.phone = "Required";
    if (persona === "company" && !orgName.trim())
      next.orgName = "Business name required";
    if (!accepted) next.accepted = "You must accept to continue";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await register({
        persona,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        organizationName: persona === "company" ? orgName.trim() : undefined,
        channel: "email",
      });
      router.push(
        `/verify?to=${encodeURIComponent(email.trim())}&via=email&purpose=register`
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
      eyebrow="Create account"
      title={
        <>
          Start earning on <em className="text-gold italic">Servygo</em>.
        </>
      }
      description="Choose how you work — solo or as a company. Team members don't register here; they join through an invite from their company admin."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-forest underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </span>
          <Link
            href="/invite"
            className="text-stone hover:text-forest hover:underline"
          >
            Have an invite code?
          </Link>
        </div>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        {/* Persona picker */}
        <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <legend className="sr-only">Choose provider type</legend>
          <PersonaCard
            selected={persona === "individual"}
            onSelect={() => setPersona("individual")}
            icon={<UserRound className="h-5 w-5" />}
            title="Independent pro"
            description="I'll work solo and bid on my own jobs."
          />
          <PersonaCard
            selected={persona === "company"}
            onSelect={() => setPersona("company")}
            icon={<Building2 className="h-5 w-5" />}
            title="Company"
            description="I manage a team and dispatch workers."
          />
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="First name" error={errors.firstName}>
            <Input
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              invalid={!!errors.firstName}
            />
          </Field>
          <Field label="Last name" error={errors.lastName}>
            <Input
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              invalid={!!errors.lastName}
            />
          </Field>
        </div>

        <Field label="Email" error={errors.email}>
          <Input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            invalid={!!errors.email}
          />
        </Field>

        <Field label="Mobile phone" error={errors.phone} hint="We'll send a verification code here too.">
          <Input
            type="tel"
            autoComplete="tel"
            placeholder="+1 306 555 0198"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            invalid={!!errors.phone}
          />
        </Field>

        {persona === "company" && (
          <Field label="Business name" error={errors.orgName}>
            <Input
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              invalid={!!errors.orgName}
            />
          </Field>
        )}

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
            and{" "}
            <Link href="/legal/privacy" className="underline">
              Privacy Policy
            </Link>
            , and confirm my information is accurate.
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
          {loading ? "Creating…" : "Create account & send code"}
        </Button>
      </form>
    </AuthCard>
  );
}

function PersonaCard({
  selected,
  onSelect,
  icon,
  title,
  description,
}: {
  selected: boolean;
  onSelect: () => void;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "group flex items-start gap-3 rounded-xl border p-4 text-left transition-all",
        selected
          ? "border-forest bg-mint/40 shadow-[0_8px_20px_rgba(12,21,9,0.08)]"
          : "border-sand bg-cream hover:border-mid"
      )}
    >
      <Label className="sr-only">{title}</Label>
      <span
        className={cn(
          "grid h-10 w-10 flex-none place-items-center rounded-lg",
          selected ? "bg-forest text-cream" : "bg-warm text-mid"
        )}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block font-serif text-[17px] text-forest">
          {title}
        </span>
        <span className="mt-0.5 block text-[12.5px] leading-[1.45] text-stone">
          {description}
        </span>
      </span>
    </button>
  );
}
