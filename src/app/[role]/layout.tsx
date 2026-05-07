import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { isPortalRole } from "@/config/roles";

type RoleLayoutProps = {
  children: ReactNode;
  params: Promise<{ role: string }>;
};

export default async function RoleLayout({
  children,
  params,
}: RoleLayoutProps) {
  const { role } = await params;

  if (!isPortalRole(role)) {
    notFound();
  }

  return (
    <AppShell
      role={role}
      eyebrow="Provider Portal Foundation"
      title="Operational Shell"
    >
      {children}
    </AppShell>
  );
}
