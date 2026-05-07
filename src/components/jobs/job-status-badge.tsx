import type { JobStatus } from "@/lib/mock/types";
import { statusLabel, statusTone } from "@/lib/mock/jobs";
import { Badge } from "@/components/ui/badge";

type Props = {
  status: JobStatus;
  className?: string;
};

/**
 * Thin wrapper around `Badge` so every job surface renders the same
 * status label + tone. Keeps tone/label logic in the mock-data module.
 */
export function JobStatusBadge({ status, className }: Props) {
  return (
    <Badge tone={statusTone(status)} className={className}>
      {statusLabel(status)}
    </Badge>
  );
}
