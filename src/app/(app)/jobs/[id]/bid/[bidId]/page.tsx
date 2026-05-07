"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import { bidsForJob, findJobById } from "@/lib/mock/jobs";
import { BidComposer } from "@/components/jobs/bid-composer";
import { BidStatusChip } from "@/components/jobs/bid-status-chip";
import { Card } from "@/components/ui/card";

export default function BidStatusPage() {
  const { user } = useAuth();
  const params = useParams<{ id: string; bidId: string }>();
  const id = params?.id;
  const bidId = params?.bidId;
  if (!id || !bidId || !user) return null;

  const job = findJobById(id);
  if (!job) notFound();

  const bid = bidsForJob(job.id).find((b) => b.id === bidId);
  if (!bid) notFound();

  return (
    <div className="flex flex-col gap-5">
      <Link
        href={`/jobs/${job.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-gold"
      >
        <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" aria-hidden>
          <path
            d="M12 8H4m0 0 3-3m-3 3 3 3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Back to job
      </Link>

      <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-mid">
            Bid status
          </p>
          <p className="mt-1 font-serif text-xl text-forest">{job.title}</p>
          <p className="mt-0.5 text-xs text-mid">
            Submitted {new Date(bid.submittedAt).toLocaleString()}
          </p>
        </div>
        <BidStatusChip status={bid.status} />
      </Card>

      {bid.status === "pending" ? (
        <BidComposer job={job} providerId={user.id} existingBid={bid} />
      ) : (
        <Card className="p-5">
          <p className="text-sm text-mid">
            {bid.status === "accepted"
              ? "This bid was accepted. The job is on your schedule."
              : bid.status === "rejected"
              ? "This bid wasn't picked. No penalty — try another."
              : "You withdrew this bid."}
          </p>
        </Card>
      )}
    </div>
  );
}
