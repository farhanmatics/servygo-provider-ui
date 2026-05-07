import type { JobBid } from "@/lib/mock/types";
import { bidStatusTone } from "@/lib/mock/jobs";
import { Badge } from "@/components/ui/badge";

const LABEL: Record<JobBid["status"], string> = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

export function BidStatusChip({
  status,
  className,
}: {
  status: JobBid["status"];
  className?: string;
}) {
  return (
    <Badge tone={bidStatusTone(status)} className={className}>
      {LABEL[status]}
    </Badge>
  );
}
