"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { useAuth } from "@/lib/auth/auth-provider";

export default function ForgotPage() {
  const router = useRouter();
  const { requestOtp } = useAuth();
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email.");
      return;
    }
    setLoading(true);
    try {
      await requestOtp({
        channel: "email",
        destination: email.trim(),
        purpose: "reset",
      });
      router.push(
        `/verify?to=${encodeURIComponent(email.trim())}&via=email&purpose=reset`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      eyebrow="Password reset"
      title={
        <>
          Let&apos;s get you back <em className="text-gold italic">in</em>.
        </>
      }
      description="Enter the email on your Servygo account. We'll send a 6-digit code so you can set a new password."
      footer={
        <span>
          Remembered it?{" "}
          <Link
            href="/login"
            className="font-semibold text-forest underline-offset-4 hover:underline"
          >
            Back to sign in
          </Link>
        </span>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        <Field label="Email address" error={error ?? undefined}>
          <Input
            type="email"
            autoComplete="email"
            placeholder="name@servygo.ca"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            invalid={!!error}
            autoFocus
          />
        </Field>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Sending code…" : "Send reset code"}
        </Button>
      </form>
    </AuthCard>
  );
}
