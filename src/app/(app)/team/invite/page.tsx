"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import { createInvite, invitePreviewBody, MOCK_ORG_NAME } from "@/lib/mock/team";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";

export default function TeamInviteOnePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [coverage, setCoverage] = React.useState("");
  const [welcome, setWelcome] = React.useState("");
  const [channel, setChannel] = React.useState<"email" | "sms">("email");
  const [preview, setPreview] = React.useState<string | null>(null);

  if (!user) return null;
  const adminId = user.id;

  function buildPreview() {
    setPreview(
      invitePreviewBody({
        firstName,
        lastName,
        organizationName: MOCK_ORG_NAME,
        title,
        coverageNote: coverage,
        welcomeNote: welcome,
      })
    );
  }

  function submit() {
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      toast({
        tone: "gold",
        title: "Missing fields",
        description: "First name, last name, and email are required.",
      });
      return;
    }
    const inv = createInvite({
      firstName,
      lastName,
      email,
      phone: phone || undefined,
      title: title || undefined,
      coverageNote: coverage || undefined,
      welcomeNote: welcome || undefined,
      channel,
      adminUserId: adminId,
    });
    toast({
      tone: "success",
      title: "Invite created",
      description: `Token ${inv.token} (mock).`,
    });
    router.push("/team/invites");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Card className="p-6">
        <h2 className="font-serif text-xl text-forest">Invite a worker</h2>
        <p className="mt-2 text-sm text-stone">
          FR-1.1 — single invite with optional SMS. Preview updates before you
          send (mock: no real email).
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="First name" htmlFor="fn">
            <Input
              id="fn"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </Field>
          <Field label="Last name" htmlFor="ln">
            <Input
              id="ln"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </Field>
        </div>
        <Field label="Work email" className="mt-4" htmlFor="em">
          <Input
            id="em"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Mobile (optional, SMS)" className="mt-4" htmlFor="ph">
          <Input
            id="ph"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </Field>
        <Field label="Role / title" className="mt-4" htmlFor="ti">
          <Input
            id="ti"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Lead cleaner"
          />
        </Field>
        <Field label="Coverage note" className="mt-4" htmlFor="cov">
          <Input
            id="cov"
            value={coverage}
            onChange={(e) => setCoverage(e.target.value)}
            placeholder="Territories or categories"
          />
        </Field>
        <Field label="Welcome note" className="mt-4" htmlFor="wn">
          <Textarea
            id="wn"
            rows={3}
            value={welcome}
            onChange={(e) => setWelcome(e.target.value)}
          />
        </Field>
        <Field label="Primary channel" className="mt-4" htmlFor="ch">
          <Select
            id="ch"
            value={channel}
            onChange={(e) => setChannel(e.target.value as "email" | "sms")}
          >
            <option value="email">Email</option>
            <option value="sms">SMS (requires phone)</option>
          </Select>
        </Field>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={buildPreview}>
            Refresh preview
          </Button>
          <Button type="button" variant="primary" onClick={submit}>
            Create invite
          </Button>
          <Button asChild variant="outline">
            <Link href="/team/invite/bulk">Bulk CSV instead</Link>
          </Button>
        </div>
      </Card>

      <Card className="h-fit p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-stone">
          {channel === "email" ? "Email" : "SMS"} preview
        </p>
        <pre className="mt-3 max-h-[420px] overflow-auto whitespace-pre-wrap rounded-lg border border-sand bg-cream p-3 text-[12px] text-forest">
          {preview ??
            "Tap “Refresh preview” to generate copy from the form."}
        </pre>
      </Card>
    </div>
  );
}
