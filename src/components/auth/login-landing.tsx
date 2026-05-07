import type {
  AuthAttemptResult,
  LoginSnapshot,
} from "@/types/auth";

import { SignInPanel } from "@/components/auth/sign-in-panel";

type LoginLandingProps = {
  snapshot: LoginSnapshot;
  passwordResult: AuthAttemptResult;
  googleResult: AuthAttemptResult;
};

export function LoginLanding({
  snapshot,
  passwordResult,
  googleResult,
}: LoginLandingProps) {
  return (
    <div className="mx-auto max-w-[560px]">
      <SignInPanel
        snapshot={snapshot}
        passwordResult={passwordResult}
        googleResult={googleResult}
      />
    </div>
  );
}
