"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";

export default function InviteLookupPage() {
  const router = useRouter();
  const [token, setToken] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = token.trim();
    if (!trimmed) {
      setError("Paste the invite code from the email or SMS your employer sent.");
      return;
    }
    router.push(`/invite/${encodeURIComponent(trimmed)}`);
  }

  return (
    <AuthCard
      eyebrow="Team members"
      title={
        <>
          Join your <em className="text-gold italic">crew</em>
        </>
      }
      description="If your company invited you to Servygo, paste the invite code below. Team members don't sign up directly — they're added by their company admin."
      footer={
        <span>
          Not invited?{" "}
          <Link
            href="/register"
            className="font-semibold text-forest underline-offset-4 hover:underline"
          >
            Create an account instead
          </Link>
        </span>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        <Field
          label="Invite code"
          hint="Paste the token from the invite email. Demo: inv_brightsquare_jelani"
          error={error ?? undefined}
        >
          <Input
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="inv_brightsquare_jelani"
            invalid={!!error}
            autoFocus
          />
        </Field>
        <Button type="submit" className="w-full">
          Continue
        </Button>
      </form>
    </AuthCard>
  );
}
