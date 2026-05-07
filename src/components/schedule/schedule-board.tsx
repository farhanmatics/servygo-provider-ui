import type { ScheduleSnapshot } from "@/types/portal";
import { BlackoutDateList } from "@/components/schedule/blackout-date-list";
import { CoverageWarningCard } from "@/components/schedule/coverage-warning-card";
import { WeeklyAvailabilityEditor } from "@/components/schedule/weekly-availability-editor";

type ScheduleBoardProps = {
  snapshot: ScheduleSnapshot;
};

const coverageTone = {
  open: "bg-[var(--mint)] text-[var(--forest)]",
  partial: "bg-[var(--pale)] text-[var(--forest)]",
  full: "bg-[var(--mint)] text-[var(--forest)]",
  unavailable: "bg-[#fff1f4] text-[var(--ink)]",
};

const riskTone = {
  healthy: "bg-[var(--mint)] text-[var(--forest)]",
  tight: "bg-[var(--pale)] text-[var(--forest)]",
  critical: "bg-[#fff1f4] text-[var(--ink)]",
};

export function ScheduleBoard({ snapshot }: ScheduleBoardProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-[28px] bg-[linear-gradient(135deg,var(--forest),var(--olive))] px-6 py-6 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
          Schedule workspace
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-5xl leading-none">
          {snapshot.title}
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[rgba(253,250,242,0.82)]">
          {snapshot.summary}
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <div className="rounded-[28px] border border-[var(--linen)] bg-[var(--warm)] px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Weekly availability
          </h3>
          <div className="mt-4 space-y-3">
            {snapshot.availability.map((day) => (
              <div
                key={day.day}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-white px-4 py-4"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--forest)]">{day.day}</p>
                  <p className="mt-1 text-sm leading-6 text-[var(--stone)]">{day.hours}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${coverageTone[day.coverage]}`}
                >
                  {day.coverage}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <WeeklyAvailabilityEditor
            items={snapshot.editableAvailability}
            overrideNote={snapshot.overrideNote}
          />

          <BlackoutDateList items={snapshot.blackoutDates} />

          {snapshot.teamCoverage.length > 0 ? (
            <section className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
              <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
                Team coverage
              </h3>
              <div className="mt-4 space-y-3">
                {snapshot.teamCoverage.map((item) => (
                  <div
                    key={item.day}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--forest)]">{item.day}</p>
                      <p className="mt-1 text-sm leading-6 text-[var(--stone)]">
                        {item.booked} booked | {item.available} available
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${riskTone[item.risk]}`}
                    >
                      {item.risk}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <CoverageWarningCard notes={snapshot.policyNotes} />
        </div>
      </section>
    </div>
  );
}
