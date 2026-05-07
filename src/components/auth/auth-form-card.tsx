import Link from "next/link";
import type { ReactNode } from "react";

type AuthFormCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  fields: Array<{
    label: string;
    type: "email" | "password" | "tel" | "text";
    placeholder: string;
  }>;
  primaryActionLabel: string;
  helperLinks?: Array<{ href: string; label: string }>;
  notices?: Array<{
    eyebrow: string;
    title: string;
    description: string;
    tone?: "default" | "warning" | "blocked" | "success";
  }>;
  footer?: ReactNode;
};

export function AuthFormCard({
  eyebrow,
  title,
  description,
  fields,
  primaryActionLabel,
  helperLinks,
  notices,
  footer,
}: AuthFormCardProps) {
  return (
    <section className="mx-auto max-w-[720px] rounded-[32px] border border-[var(--linen)] bg-white px-6 py-6 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--mid)]">
        {eyebrow}
      </p>
      <h2 className="mt-3 font-[family-name:var(--font-heading)] text-5xl leading-none text-[var(--forest)]">
        {title}
      </h2>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--stone)]">
        {description}
      </p>

      <form className="mt-8 space-y-4">
        {fields.map((field) => (
          <label key={field.label} className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--stone)]">
              {field.label}
            </span>
            <input
              type={field.type}
              placeholder={field.placeholder}
              className="mt-2 w-full rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4 text-sm text-[var(--forest)] outline-none transition focus:border-[var(--leaf)]"
            />
          </label>
        ))}

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-full bg-[var(--gold)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--gilt)]"
        >
          {primaryActionLabel}
        </button>
      </form>

      {helperLinks && helperLinks.length > 0 ? (
        <div className="mt-6 flex flex-wrap gap-3 text-sm text-[var(--mid)]">
          {helperLinks.map((link) => (
            <Link key={link.href} href={link.href} className="font-semibold">
              {link.label}
            </Link>
          ))}
        </div>
      ) : null}

      {notices && notices.length > 0 ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {notices.map((notice) => (
            <div
              key={notice.title}
              className={`rounded-[24px] border px-4 py-4 ${
                notice.tone === "success"
                  ? "border-[rgba(112,138,61,0.28)] bg-[rgba(235,245,212,0.55)]"
                  : notice.tone === "warning"
                    ? "border-[rgba(201,164,84,0.28)] bg-[rgba(201,164,84,0.12)]"
                    : notice.tone === "blocked"
                      ? "border-[rgba(184,98,58,0.28)] bg-[rgba(184,98,58,0.08)]"
                      : "border-[var(--linen)] bg-[var(--warm)]"
              }`}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
                {notice.eyebrow}
              </p>
              <p className="mt-3 text-base font-semibold text-[var(--forest)]">
                {notice.title}
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                {notice.description}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {footer ? <div className="mt-6">{footer}</div> : null}
    </section>
  );
}
