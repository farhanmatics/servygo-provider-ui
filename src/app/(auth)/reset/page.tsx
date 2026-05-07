"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";

export default function ResetPage() {
  const router = useRouter();
  const [pwd, setPwd] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [submitting, setSubmitting] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (pwd.length < 8) next.pwd = "Use at least 8 characters";
    if (pwd !== confirm) next.confirm = "Passwords don't match";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 450));
    setSubmitting(false);
    toast({
      tone: "success",
      title: "Password updated",
      description: "You can now sign in with your new password.",
    });
    router.replace("/login");
  }

  return (
    <AuthCard
      eyebrow="Password reset"
      title={
        <>
          Set a <em className="text-gold italic">new password</em>
        </>
      }
      description="Pick something memorable but strong. At least 8 characters."
      footer={
        <span>
          Changed your mind?{" "}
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
        <Field label="New password" error={errors.pwd}>
          <Input
            type="password"
            autoComplete="new-password"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            invalid={!!errors.pwd}
            autoFocus
          />
        </Field>
        <Field label="Confirm password" error={errors.confirm}>
          <Input
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            invalid={!!errors.confirm}
          />
        </Field>
        <Button type="submit" className="w-full" disabled={submitting}>
          <CheckCircle2 className="h-4 w-4" />
          {submitting ? "Saving…" : "Save password"}
        </Button>
      </form>
    </AuthCard>
  );
}
