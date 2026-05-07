type JobTimerCardProps = {
  timerLabel?: string;
};

export function JobTimerCard({ timerLabel }: JobTimerCardProps) {
  return (
    <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
      <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
        Execution timer
      </h3>
      <p className="mt-4 text-3xl font-semibold text-[var(--forest)]">
        {timerLabel ?? "Not started yet"}
      </p>
      <p className="mt-3 text-sm leading-7 text-[var(--stone)]">
        Use this mock timer surface to validate en route, in-progress, and completion state transitions before wiring real event timestamps.
      </p>
    </div>
  );
}
