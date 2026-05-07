"use client";

import * as React from "react";
import { createSupportTicket } from "@/lib/mock/profile-settings";
import { PhotoUploader } from "@/components/ui/photo-uploader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";

export default function HelpContactPage() {
  const [topic, setTopic] = React.useState("billing");
  const [jobId, setJobId] = React.useState("");
  const [body, setBody] = React.useState("");
  const [photos, setPhotos] = React.useState<string[]>([]);
  const [ticketId, setTicketId] = React.useState<string | null>(null);

  const submit = () => {
    if (body.trim().length < 8) {
      toast({
        tone: "danger",
        title: "Add a bit more detail",
        description: "So our mock agent knows how to route the ticket.",
      });
      return;
    }
    const id = createSupportTicket({
      topic,
      body: body.trim(),
      jobId: jobId.trim() || undefined,
    });
    setTicketId(id);
    toast({
      tone: "success",
      title: "Ticket submitted",
      description: `Reference ${id}`,
    });
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="text-xl">Contact support</CardTitle>
        <p className="text-[14px] text-stone">
          Mock form — nothing is sent off-device. You will get a generated
          ticket id for demos.
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        {ticketId ? (
          <p className="rounded-lg border border-leaf/40 bg-warm/40 px-4 py-3 text-[14px] text-forest">
            Saved as <strong>{ticketId}</strong>. We will follow up by email in
            production.
          </p>
        ) : null}

        <Field label="Topic" htmlFor="topic">
          <Select
            id="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            <option value="billing">Billing &amp; payouts</option>
            <option value="jobs">Jobs &amp; customers</option>
            <option value="account">Account access</option>
            <option value="safety">Safety &amp; trust</option>
            <option value="other">Other</option>
          </Select>
        </Field>

        <Field
          label="Job ID (optional)"
          htmlFor="job"
          hint="Links the ticket to a booking when relevant."
        >
          <Input
            id="job"
            value={jobId}
            onChange={(e) => setJobId(e.target.value)}
            placeholder="job_001"
          />
        </Field>

        <Field label="What happened?" htmlFor="body" required>
          <Textarea
            id="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={5}
            placeholder="Steps, times, and what you expected vs what you saw."
          />
        </Field>

        <PhotoUploader
          value={photos}
          onChange={setPhotos}
          max={3}
          label="Screenshots (optional)"
          hint="Evidence attachments are kept as object URLs in this demo."
        />

        <Button type="button" variant="primary" onClick={submit}>
          Submit ticket
        </Button>
      </CardContent>
    </Card>
  );
}
