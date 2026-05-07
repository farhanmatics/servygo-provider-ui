import { AuthShell } from "@/components/auth/auth-shell";
import { MfaChallengePanel } from "@/components/auth/mfa-challenge-panel";
import {
  getMfaChallengeSnapshot,
  verifyOtp,
} from "@/lib/api/mock/auth-service";

export default async function OtpPage() {
  const snapshot = await getMfaChallengeSnapshot();
  const examples = await Promise.all([
    verifyOtp({ challengeId: snapshot.challengeId, code: "123456" }),
    verifyOtp({ challengeId: snapshot.challengeId, code: "654321" }),
    verifyOtp({ challengeId: snapshot.challengeId, code: "000000" }),
    verifyOtp({ challengeId: snapshot.challengeId, code: "999999" }),
  ]);

  return (
    <AuthShell
      eyebrow="One-time passcode"
      title="Enter the OTP and continue into the app."
      summary="In mock mode, the OTP screen behaves like the real continuation step after email/password or Google login. The happy path accepts any input, while explicit edge states remain visible for later service replacement."
    >
      <MfaChallengePanel
        snapshot={snapshot}
        examples={examples}
        successRoute="/provider-company/overview"
      />
    </AuthShell>
  );
}
