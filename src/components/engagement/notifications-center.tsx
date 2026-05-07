import type { NotificationsSnapshot } from "@/types/portal";
import { EscalationHistory } from "@/components/engagement/escalation-history";
import { SafetyAlertCard } from "@/components/engagement/safety-alert-card";

type NotificationsCenterProps = {
  snapshot: NotificationsSnapshot;
};

const channelTone = {
  push: "bg-[var(--mint)] text-[var(--forest)]",
  email: "bg-[var(--pale)] text-[var(--forest)]",
  "in-app": "bg-[rgba(12,21,9,0.08)] text-[var(--forest)]",
};

const stateTone = {
  unread: "bg-[var(--pale)] text-[var(--forest)]",
  read: "bg-[rgba(12,21,9,0.08)] text-[var(--stone)]",
  "action-required": "bg-[#fff1f4] text-[var(--ink)]",
};

export function NotificationsCenter({ snapshot }: NotificationsCenterProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-[28px] bg-[linear-gradient(135deg,var(--forest),var(--olive))] px-6 py-6 text-[var(--cream)] shadow-[0_24px_72px_rgba(12,21,9,0.18)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spring)]">
          Notifications
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-heading)] text-4xl leading-none sm:text-5xl">
          {snapshot.title}
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[rgba(253,250,242,0.82)]">
          {snapshot.summary}
        </p>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-4">
          <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
            <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
              Queue status
            </h3>
            <p className="mt-4 text-3xl font-semibold text-[var(--forest)]">
              {snapshot.unreadCount}
            </p>
            <p className="mt-3 text-sm leading-7 text-[var(--stone)]">
              {snapshot.escalationNote}
            </p>
          </div>
          <SafetyAlertCard note="This web surface represents the escalation path and monitoring state for emergency alerts. Real delivery guarantees remain outside the mock UI and depend on backend notification orchestration." />
          <EscalationHistory items={snapshot.safetyHistory} />
        </div>

        <div className="rounded-[28px] border border-[var(--linen)] bg-white px-5 py-5 shadow-[0_18px_44px_rgba(12,21,9,0.06)]">
          <h3 className="font-[family-name:var(--font-heading)] text-3xl leading-none text-[var(--forest)]">
            Recent alerts
          </h3>
          <div className="mt-4 space-y-3">
            {snapshot.items.map((item) => (
              <div
                key={item.id}
                className="rounded-[20px] border border-[var(--linen)] bg-[var(--warm)] px-4 py-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[var(--forest)]">
                    {item.title}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${channelTone[item.channel]}`}
                    >
                      {item.channel}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${stateTone[item.state]}`}
                    >
                      {item.state.replace("-", " ")}
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                  {item.detail}
                </p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--mid)]">
                  {item.receivedAt}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
