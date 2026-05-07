import { Placeholder } from "../_placeholder";

export default function NotificationsPage() {
  return (
    <Placeholder
      eyebrow="Notifications"
      title={
        <>
          Your <em className="text-gold italic">activity feed</em>
        </>
      }
      description="A chronological feed of offers, payouts, ratings, invite activity, document reminders and system alerts. Filters by type, day, and priority."
      phase="B"
      bullets={[
        "Mark all / per-item read",
        "Priority triage (offers-first toggle)",
        "Grouped by day & category",
      ]}
    />
  );
}
