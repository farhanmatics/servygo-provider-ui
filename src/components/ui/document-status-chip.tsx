import * as React from "react";
import {
  AlertTriangle,
  Check,
  Clock,
  FileWarning,
  ShieldAlert,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { DocumentStatus } from "@/lib/mock/types";

type StatusMeta = {
  label: string;
  tone: string;
  icon: React.ComponentType<{ className?: string }>;
};

const MAP: Record<DocumentStatus, StatusMeta> = {
  missing: {
    label: "Missing",
    tone: "bg-warm text-stone border-sand",
    icon: Upload,
  },
  "pending-review": {
    label: "In review",
    tone: "bg-info/10 text-[#0e4f7a] border-info/30",
    icon: Clock,
  },
  verified: {
    label: "Verified",
    tone: "bg-[#04bf00]/12 text-[#0a7a0a] border-[#04bf00]/30",
    icon: Check,
  },
  rejected: {
    label: "Rejected",
    tone: "bg-danger/12 text-[#8c1028] border-danger/30",
    icon: ShieldAlert,
  },
  "expires-soon": {
    label: "Expires soon",
    tone: "bg-warning/20 text-[#7a5a00] border-warning/40",
    icon: AlertTriangle,
  },
  expired: {
    label: "Expired",
    tone: "bg-danger/12 text-[#8c1028] border-danger/30",
    icon: FileWarning,
  },
};

/**
 * Compact pill that pairs a document's verification status with the right
 * icon + colour. Keep status terminology consistent between the documents
 * centre and the onboarding checklist.
 */
export function DocumentStatusChip({
  status,
  className,
}: {
  status: DocumentStatus;
  className?: string;
}) {
  const meta = MAP[status];
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.04em]",
        meta.tone,
        className
      )}
    >
      <Icon className="h-3 w-3" />
      {meta.label}
    </span>
  );
}
