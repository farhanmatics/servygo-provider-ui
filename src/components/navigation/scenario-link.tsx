"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";

type ScenarioLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<typeof Link>, "href" | "className" | "children">;

export function ScenarioLink({
  href,
  className,
  children,
  ...rest
}: ScenarioLinkProps) {
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const finalHref = query ? `${href}?${query}` : href;

  return (
    <Link href={finalHref} className={className} {...rest}>
      {children}
    </Link>
  );
}
