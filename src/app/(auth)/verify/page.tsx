"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { OtpInput } from "@/components/ui/otp-input";
import { useAuth } from "@/lib/auth/auth-provider";
import { DEMO_OTP } from "@/lib/auth/constants";

export default function VerifyPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { pendingChallenge, verifyOtp, requestOtp } = useAuth();

  const to = params.get("to") ?? pendingChallenge?.destination ?? "";
  const via = (params.get("via") as "email" | "phone") ?? "email";

  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [secondsLeft, setSecondsLeft] = React.useState(45);

  React.useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = window.setInterval(
      () => setSecondsLeft((s) => Math.max(0, s - 1)),
      1000
    );
    return () => window.clearInterval(id);
  }, [secondsLeft]);

  React.useEffect(() => {
    // If we landed here without a challenge, bounce back to login.
    if (!pendingChallenge && !to) {
      router.replace("/login");
    }
  }, [pendingChallenge, to, router]);

  async function onSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!pendingChallenge) {
      setError("The verification session expired. Please request a new code.");
      return;
    }
    if (code.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const session = await verifyOtp({
        challengeId: pendingChallenge.id,
        code,
      });
      router.replace(
        session.user.onboardingComplete ? "/dashboard" : "/onboarding"
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid code.");
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    if (!pendingChallenge) return;
    await requestOtp({
      channel: pendingChallenge.channel,
      destination: pendingChallenge.destination,
      purpose: pendingChallenge.purpose,
      persona: pendingChallenge.persona,
      bootstrap: pendingChallenge.bootstrap,
    });
    setSecondsLeft(45);
  }

  return (
    <AuthCard
      eyebrow={`Verify · ${via === "email" ? "Email" : "SMS"}`}
      title={
        <>
          Enter your <em className="text-gold italic">6-digit code</em>
        </>
      }
      description={
        <>
          We sent a code to <strong className="text-forest">{to}</strong>. It
          expires in 10 minutes.{" "}
          <span className="text-[12px] text-stone">
            (Demo: code is <code>{DEMO_OTP}</code>)
          </span>
        </>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>
            Wrong destination?{" "}
            <Link
              href="/login"
              className="font-semibold text-forest underline-offset-4 hover:underline"
            >
              Start again
            </Link>
          </span>
          {secondsLeft > 0 ? (
            <span className="text-stone">Resend in {secondsLeft}s</span>
          ) : (
            <button
              type="button"
              onClick={resend}
              className="font-semibold text-forest hover:underline"
            >
              Resend code
            </button>
          )}
        </div>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        <OtpInput
          length={6}
          value={code}
          onChange={setCode}
          onComplete={(v) => {
            setCode(v);
            // Auto-submit once all 6 digits are entered.
            setTimeout(() => onSubmit(), 100);
          }}
          autoFocus
          invalid={!!error}
        />
        {error && (
          <p role="alert" className="text-[12.5px] text-danger">
            {error}
          </p>
        )}
        <Button
          type="submit"
          disabled={loading || code.length !== 6}
          className="w-full"
        >
          {loading ? "Verifying…" : "Verify & continue"}
        </Button>
      </form>
    </AuthCard>
  );
}
