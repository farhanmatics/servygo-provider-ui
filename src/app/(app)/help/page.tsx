"use client";

import * as React from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/auth-provider";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type FaqItem = { q: string; a: string };

const FAQ_BY_CATEGORY: Record<string, FaqItem[]> = {
  "Getting started": [
    {
      q: "How do I go live after onboarding?",
      a: "Submit your documents for review. Trust & Safety flips your activation to active — you will see the banner disappear and jobs unlock.",
    },
    {
      q: "Where do I set my availability?",
      a: "Use Schedule in the sidebar to edit weekly windows, blackouts, and travel radius. Changes are mocked locally in this demo.",
    },
  ],
  Jobs: [
    {
      q: "What does “awaiting confirm” mean?",
      a: "You finished on site and sent evidence. The customer has a window to confirm before the job auto-completes.",
    },
    {
      q: "Can I cancel after I have accepted?",
      a: "Yes, but cancellations may affect your performance metrics. Use the cancel flow and pick an accurate reason.",
    },
  ],
  Payouts: [
    {
      q: "When do I get paid?",
      a: "Payouts batch after jobs complete and pass any holds. In production this follows your payout schedule and bank rails.",
    },
  ],
  Safety: [
    {
      q: "How do I report an unsafe site?",
      a: "Use the floating Safety button or contact support with photos. We prioritize urgent safety tickets.",
    },
  ],
};

export default function HelpPage() {
  const { persona } = useAuth();

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-prose text-[15px] leading-relaxed text-stone">
          Quick answers for providers. Your persona:{" "}
          <span className="font-medium text-forest">{persona ?? "—"}</span>.
        </p>
        <Button asChild variant="primary">
          <Link href="/help/contact">Contact support</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Object.keys(FAQ_BY_CATEGORY).map((title) => (
          <Card key={title} className="border-sand/80">
            <CardContent className="p-5">
              <p className="font-serif text-lg text-forest">{title}</p>
              <p className="mt-2 text-[13px] text-stone">
                {FAQ_BY_CATEGORY[title]!.length} articles
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-10">
        {Object.entries(FAQ_BY_CATEGORY).map(([category, items]) => (
          <section key={category} className="space-y-3">
            <h2 className="font-serif text-2xl text-forest">{category}</h2>
            <div className="space-y-2">
              {items.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-xl border border-sand/80 bg-cream px-4 py-3"
                >
                  <summary className="cursor-pointer list-none font-medium text-forest [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center justify-between gap-2">
                      {item.q}
                      <span className="text-gold transition group-open:rotate-90">
                        ›
                      </span>
                    </span>
                  </summary>
                  <p className="mt-3 text-[14px] leading-relaxed text-stone">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
