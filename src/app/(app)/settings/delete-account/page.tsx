"use client";

import * as React from "react";
import { useAuth } from "@/lib/auth/auth-provider";
import {
  cancelDeleteAccount,
  countBlockingJobsForDeletion,
  getDeleteAccountRequest,
  scheduleDeleteAccount,
} from "@/lib/mock/profile-settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";

const DELETE_PHRASE = "DELETE";

export default function SettingsDeleteAccountPage() {
  const { user, persona } = useAuth();
  const [reasonKind, setReasonKind] = React.useState("rather-not-say");
  const [reasonDetail, setReasonDetail] = React.useState("");
  const [phrase, setPhrase] = React.useState("");
  const [pending, setPending] = React.useState(getDeleteAccountRequest);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mock localStorage hydrate
    setPending(getDeleteAccountRequest());
  }, []);

  if (!user || !persona) {
    return <p className="text-stone">Sign in to manage account deletion.</p>;
  }

  const blocking = countBlockingJobsForDeletion(persona, user.id);
  const canSubmit = blocking === 0 && phrase.trim() === DELETE_PHRASE;

  const submit = () => {
    if (blocking > 0) {
      toast({
        tone: "danger",
        title: "Finish or reassign active jobs first",
      });
      return;
    }
    if (!canSubmit) {
      toast({
        tone: "danger",
        title: `Type ${DELETE_PHRASE} to confirm`,
      });
      return;
    }
    const reason =
      reasonKind === "other"
        ? reasonDetail.trim() || "other"
        : reasonKind;
    scheduleDeleteAccount(reason);
    setPending(getDeleteAccountRequest());
    setPhrase("");
    toast({
      tone: "success",
      title: "Deletion scheduled — 14-day grace (mock)",
    });
  };

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      {pending ? (
        <Card className="border-gold/50 bg-warm/50">
          <CardHeader>
            <CardTitle className="text-lg">Deletion scheduled</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-[14px]">
            <p>
              Your account is set to close after{" "}
              <strong>
                {new Date(pending.scheduledFor).toLocaleDateString()}
              </strong>
              . Reason recorded: {pending.reason}
            </p>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                cancelDeleteAccount();
                setPending(null);
                toast({ tone: "success", title: "Deletion cancelled" });
              }}
            >
              Cancel deletion
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Delete account</CardTitle>
          <p className="text-[14px] text-stone">
            This demo simulates a 14-day grace period. Production would verify
            identity and settle payouts before closure.
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          {blocking > 0 ? (
            <p className="rounded-lg border border-danger/40 bg-cream px-4 py-3 text-[14px] text-forest">
              You have <strong>{blocking}</strong> active job
              {blocking === 1 ? "" : "s"}. Complete or cancel them before
              deleting your account.
            </p>
          ) : (
            <p className="text-[14px] text-stone">
              No blocking jobs detected in the mock dataset for your role.
            </p>
          )}

          <Field label="Why are you leaving?" htmlFor="why">
            <Select
              id="why"
              value={reasonKind}
              onChange={(e) => setReasonKind(e.target.value)}
            >
              <option value="rather-not-say">Rather not say</option>
              <option value="too-busy">Too busy / pausing work</option>
              <option value="moving">Moving away</option>
              <option value="support">Support experience</option>
              <option value="other">Other</option>
            </Select>
          </Field>

          {reasonKind === "other" ? (
            <Field label="Details" htmlFor="detail">
              <Textarea
                id="detail"
                value={reasonDetail}
                onChange={(e) => setReasonDetail(e.target.value)}
                rows={3}
              />
            </Field>
          ) : null}

          <Field
            label={`Type ${DELETE_PHRASE} to confirm`}
            htmlFor="del"
            hint="This cannot be undone after the grace period in production."
          >
            <Input
              id="del"
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
              autoComplete="off"
            />
          </Field>

          <Button
            type="button"
            variant="primary"
            disabled={!canSubmit || !!pending}
            onClick={submit}
          >
            Schedule account deletion
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
