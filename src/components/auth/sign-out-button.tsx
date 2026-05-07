"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { cn } from "@/lib/utils/cn";

export function SignOutButton({
  className,
  label = "Sign out",
}: {
  className?: string;
  label?: string;
}) {
  const router = useRouter();
  const { signOut } = useAuth();

  return (
    <button
      type="button"
      onClick={() => {
        signOut();
        router.replace("/login");
      }}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-[13px] font-medium text-stone transition-colors hover:bg-warm hover:text-forest",
        className
      )}
    >
      <LogOut className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}
