import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollReveal } from "@/components/system/scroll-reveal";

export default function AboutPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <ScrollReveal>
        <p className="text-[15px] leading-relaxed text-stone">
          Servygo connects vetted providers with homeowners and small businesses
          who need dependable field work — cleaning, lawn care, handyman jobs,
          and more — with transparent pricing and trust-first operations.
        </p>
      </ScrollReveal>

      <div className="grid gap-4 md:grid-cols-2">
        <ScrollReveal delay={80}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Mission</CardTitle>
            </CardHeader>
            <CardContent className="text-[14px] leading-relaxed text-stone">
              Make it simple for great pros to find fair work, and simple for
              customers to hire with confidence — backed by verification, clear
              communication, and respectful policies.
            </CardContent>
          </Card>
        </ScrollReveal>
        <ScrollReveal delay={160}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Values</CardTitle>
            </CardHeader>
            <CardContent className="text-[14px] leading-relaxed text-stone">
              Safety first, honest pricing, privacy by design, and tools that
              respect providers&apos; time on-site and on the road.
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      <ScrollReveal delay={240}>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Milestones (illustrative)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-[14px] text-stone">
            <p>
              <strong className="text-forest">2024</strong> — Pilot in Saskatchewan
              metros; provider onboarding and document vault shipped.
            </p>
            <p>
              <strong className="text-forest">2025</strong> — Job execution
              cockpit, payouts, and team workforce tools for company accounts.
            </p>
            <p>
              <strong className="text-forest">2026</strong> — Broader categories,
              performance programs, and deeper integrations (this demo UI).
            </p>
          </CardContent>
        </Card>
      </ScrollReveal>
    </div>
  );
}
