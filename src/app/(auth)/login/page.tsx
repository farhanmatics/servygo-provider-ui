"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Segmented } from "@/components/ui/segmented";
import { useAuth } from "@/lib/auth/auth-provider";
import type { ProviderPersona } from "@/lib/auth/types";
import { DEMO_ACCOUNTS, DEMO_OTP } from "@/lib/auth/constants";

type Method = "email" | "sms";

export default function LoginPage() {
  const router = useRouter();
  const { requestOtp, switchPersona, signInWithProvider } = useAuth();

  const [method, setMethod] = React.useState<Method>("email");
  const [identifier, setIdentifier] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!identifier.trim()) {
      setError(
        method === "email"
          ? "Enter the email you signed up with."
          : "Enter your phone number."
      );
      return;
    }

    setLoading(true);
    try {
      await requestOtp({
        purpose: "login",
        channel: method,
        destination: identifier.trim(),
      });
      router.push(
        `/verify?to=${encodeURIComponent(identifier.trim())}&via=${
          method === "sms" ? "phone" : "email"
        }&purpose=login`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(persona: ProviderPersona) {
    const account = DEMO_ACCOUNTS[persona];
    if (!account) return;
    switchPersona(persona);
    setMethod("email");
    setIdentifier(account.email);
  }

  return (
    <AuthCard
      eyebrow="Sign in"
      title={
        <>
          Welcome <em className="text-gold italic">back</em>.
        </>
      }
      description="Use your registered email or phone. We'll send a 6-digit code to confirm it's you."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>
            New to Servygo?{" "}
            <Link
              href="/register"
              className="font-semibold text-forest underline-offset-4 hover:underline"
            >
              Create an account
            </Link>
          </span>
          <Link
            href="/forgot"
            className="text-stone hover:text-forest hover:underline"
          >
            Forgot something?
          </Link>
        </div>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        <Segmented<Method>
          ariaLabel="Sign in method"
          value={method}
          onChange={setMethod}
          items={[
            { value: "email", label: "Email" },
            { value: "sms", label: "Phone" },
          ]}
        />

        <Field
          label={method === "email" ? "Email address" : "Mobile number"}
          error={error ?? undefined}
        >
          <Input
            type={method === "email" ? "email" : "tel"}
            autoComplete={method === "email" ? "email" : "tel"}
            inputMode={method === "email" ? "email" : "tel"}
            placeholder={
              method === "email" ? "name@servygo.ca" : "+1 306 555 0198"
            }
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            invalid={!!error}
            autoFocus
          />
        </Field>

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Sending code…" : "Send verification code"}
        </Button>

        <div className="relative flex items-center gap-3 py-1 text-[11px] uppercase tracking-[0.2em] text-stone">
          <span className="h-px flex-1 bg-sand/80" />
          or
          <span className="h-px flex-1 bg-sand/80" />
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={async () => {
            setLoading(true);
            try {
              const session = await signInWithProvider("google");
              router.replace(
                session.user.onboardingComplete
                  ? "/dashboard"
                  : "/onboarding"
              );
            } finally {
              setLoading(false);
            }
          }}
          disabled={loading}
        >
          Continue with Google
        </Button>
      </form>

      {/* Demo helper — visible only in dev mode */}
      {process.env.NEXT_PUBLIC_SHOW_PERSONA_SWITCHER !== "false" && (
        <aside className="mt-2 rounded-xl border border-dashed border-gold/50 bg-pale/40 p-4 text-[12px] text-[#6f5b1d]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold uppercase tracking-[0.12em]">
                Demo accounts
              </p>
              <p className="mt-1 text-[11.5px] leading-[1.55] text-stone">
                Fill a test identity and verify with <code>{DEMO_OTP}</code>.
              </p>
            </div>
          </div>
          <div className="mt-3 grid gap-2">
            <Label>Pick a persona</Label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo("individual")}
                className="rounded-pill border border-sand bg-cream px-3 py-1 text-[11.5px] font-semibold text-forest hover:border-mid"
              >
                Independent pro
              </button>
              <button
                type="button"
                onClick={() => fillDemo("company")}
                className="rounded-pill border border-sand bg-cream px-3 py-1 text-[11.5px] font-semibold text-forest hover:border-mid"
              >
                Company admin
              </button>
              <button
                type="button"
                onClick={() => fillDemo("worker")}
                className="rounded-pill border border-sand bg-cream px-3 py-1 text-[11.5px] font-semibold text-forest hover:border-mid"
              >
                Team member
              </button>
            </div>
          </div>
        </aside>
      )}
    </AuthCard>
  );
}
