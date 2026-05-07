"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { portalRoles, type PortalRole } from "@/types/portal";

const roleLabels: Record<PortalRole, string> = {
  "provider-company": "Provider Company",
  "provider-individual": "Provider Individual",
  worker: "Worker",
};

type RoleSwitcherProps = {
  role: PortalRole;
  onRoleChange?: () => void;
};

export function RoleSwitcher({ role, onRoleChange }: RoleSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(nextRole: PortalRole) {
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length > 0 && portalRoles.includes(segments[0] as PortalRole)) {
      segments[0] = nextRole;
    }

    const nextPath = `/${segments.join("/")}`;
    const query = searchParams.toString();
    onRoleChange?.();
    router.push(query ? `${nextPath}?${query}` : nextPath);
  }

  return (
    <label className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mid)]">
        Demo role
      </span>
      <select
        value={role}
        onChange={(event) => handleChange(event.target.value as PortalRole)}
        className="w-full min-w-0 rounded-[18px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-3 text-sm font-semibold text-[var(--forest)] outline-none transition focus:border-[var(--leaf)] sm:min-w-[220px]"
      >
        {portalRoles.map((item) => (
          <option key={item} value={item}>
            {roleLabels[item]}
          </option>
        ))}
      </select>
    </label>
  );
}
