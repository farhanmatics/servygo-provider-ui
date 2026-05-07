import type { JobCard } from "@/types/portal";

type JobOfferActionsProps = {
  job: JobCard;
};

export function JobOfferActions({ job }: JobOfferActionsProps) {
  return (
    <div className="mt-3 rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
        Offer flow
      </p>
      <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
        {job.allocationMode === "bidding"
          ? "This job is in bidding mode. Use the detail workspace to submit or revise a bid."
          : "This job is a direct offer. Use the detail workspace to accept or reject it."}
      </p>
    </div>
  );
}
