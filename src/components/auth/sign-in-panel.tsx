import Link from "next/link";

import type { AuthAttemptResult, LoginSnapshot } from "@/types/auth";

import { AuthMethodDivider } from "@/components/auth/auth-method-divider";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

type SignInPanelProps = {
  snapshot: LoginSnapshot;
  passwordResult: AuthAttemptResult;
  googleResult: AuthAttemptResult;
};

export function SignInPanel({
  snapshot,
  passwordResult,
  googleResult,
}: SignInPanelProps) {
  const googleMethod = snapshot.methods.find((method) => method.method === "google");
  const forgotPasswordLink = snapshot.helperLinks.find(
    (link) => link.label === "Forgot password",
  );
  const secondaryLinks = snapshot.helperLinks.filter(
    (link) => link.label !== "Forgot password",
  );

  return (
    <section className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)] sm:rounded-[32px] sm:px-6 sm:py-6">
      <h2 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)] sm:text-4xl">
        {snapshot.formTitle}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--stone)]">
        {snapshot.formDescription}
      </p>

      <form className="mt-6 space-y-4 sm:mt-8">
        {snapshot.fields.map((field) => (
          <label key={field.key} className="block">
            <span className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--stone)]">
              <span>{field.label}</span>
              {field.key === "password" && forgotPasswordLink ? (
                <Link
                  href={forgotPasswordLink.href}
                  className="tracking-normal normal-case text-[var(--mid)] transition hover:text-[var(--forest)]"
                >
                  {forgotPasswordLink.label}
                </Link>
              ) : null}
            </span>
            <input
              type={field.type}
              placeholder={field.placeholder}
              className="mt-2 w-full rounded-[18px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4 text-sm text-[var(--forest)] outline-none transition focus:border-[var(--leaf)]"
            />
          </label>
        ))}

        <Link
          href={passwordResult.nextRoute}
          className="inline-flex w-full items-center justify-center rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--gilt)]"
        >
          {snapshot.primaryActionLabel}
        </Link>
      </form>

      <div className="mt-6">
        <AuthMethodDivider />
      </div>

      {googleMethod ? (
        <div className="mt-6">
          <Link href={googleResult.nextRoute} className="block">
            <GoogleSignInButton method={googleMethod} />
          </Link>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-3 text-sm text-[var(--mid)]">
        {secondaryLinks.map((link) => (
          <Link key={link.href} href={link.href} className="font-semibold">
            {link.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
