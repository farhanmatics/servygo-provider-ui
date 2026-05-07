"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import { bidsForJob, findJobById } from "@/lib/mock/jobs";
import { BidComposer } from "@/components/jobs/bid-composer";
import { Card } from "@/components/ui/card";

export default function JobBidPage() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const id = params?.id;
  if (!id || !user) return null;

  const job = findJobById(id);
  if (!job) notFound();

  // If the pro already has a pending bid, route-like redirect to the
  // specific bid page. We keep the composer mounted either way so the
  // state persists.
  const myBid = bidsForJob(job.id).find(
    (b) => b.providerId === user.id && b.status === "pending"
  );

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

      <Card className="p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-mid">
          Bidding on
        </p>
        <p className="mt-1 font-serif text-xl text-forest">{job.title}</p>
      </Card>

      <BidComposer job={job} providerId={user.id} existingBid={myBid} />
    </div>
  );
}
