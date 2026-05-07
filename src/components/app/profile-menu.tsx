"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  ChevronDown,
  HelpCircle,
  KeyRound,
  LogOut,
  Settings,
  ShieldCheck,
  User,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useAuth } from "@/lib/auth/auth-provider";
import { personaLabel } from "@/lib/auth/capabilities";
import { Avatar } from "@/components/ui/avatar";

export function ProfileMenu() {
  const { user, signOut, persona } = useAuth();
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const handleSignOut = () => {
    setOpen(false);
    signOut();
    router.replace("/login");
  };

  if (!user) return null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(
          "inline-flex items-center gap-2 rounded-pill border border-sand bg-cream py-1 pl-1 pr-2 transition-colors hover:border-mid",
          open && "border-mid"
        )}
      >
        <Avatar
          src={user.avatarUrl}
          name={`${user.firstName} ${user.lastName}`}
          size="sm"
        />
        <span className="hidden text-[13px] font-semibold text-forest sm:inline">
          {user.firstName}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-stone" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] z-40 w-72 origin-top-right overflow-hidden rounded-xl border border-sand/80 bg-cream shadow-[0_24px_60px_rgba(12,21,9,0.12)]"
        >
          <div className="flex items-center gap-3 border-b border-sand/60 bg-warm/60 p-4">
            <Avatar
              src={user.avatarUrl}
              name={`${user.firstName} ${user.lastName}`}
              size="lg"
            />
            <div className="min-w-0">
              <p className="truncate font-semibold text-forest">
                {user.firstName} {user.lastName}
              </p>
              <p className="truncate text-[12px] text-stone">{user.email}</p>
              <p className="mt-1 inline-flex items-center gap-1 rounded-pill bg-forest/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-forest">
                {personaLabel(user.persona)}
              </p>
            </div>
          </div>

          <ul className="p-1">
            <MenuItem
              href="/profile"
              icon={User}
              label="My profile"
              onSelect={() => setOpen(false)}
            />
            {(persona === "company" || persona === "worker") &&
              user.organization && (
                <MenuItem
                  href="/organization"
                  icon={Building2}
                  label={user.organization.displayName}
                  onSelect={() => setOpen(false)}
                />
              )}
            <MenuItem
              href="/earnings"
              icon={Wallet}
              label="Earnings & payouts"
              onSelect={() => setOpen(false)}
            />
            <MenuItem
              href="/settings"
              icon={Settings}
              label="Settings"
              onSelect={() => setOpen(false)}
            />
            <MenuItem
              href="/settings/security"
              icon={KeyRound}
              label="Security"
              onSelect={() => setOpen(false)}
            />
            <MenuItem
              href="/settings/privacy"
              icon={ShieldCheck}
              label="Privacy"
              onSelect={() => setOpen(false)}
            />
            <MenuItem
              href="/help"
              icon={HelpCircle}
              label="Help & support"
              onSelect={() => setOpen(false)}
            />
          </ul>

          <div className="border-t border-sand/60 p-1">
            <button
              type="button"
              onClick={handleSignOut}
              role="menuitem"
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-semibold text-danger transition-colors hover:bg-danger/10"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuItem({
  href,
  icon: Icon,
  label,
  onSelect,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  onSelect: () => void;
}) {
  return (
    <li>
      <Link
        href={href}
        role="menuitem"
        onClick={onSelect}
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] text-body transition-colors hover:bg-warm/70 hover:text-forest"
      >
        <Icon className="h-4 w-4 text-mid" />
        {label}
      </Link>
    </li>
  );
}
