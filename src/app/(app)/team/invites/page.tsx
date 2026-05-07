"use client";

import * as React from "react";
import Link from "next/link";
import { pendingInvitesTable, resendInvite, revokeInvite } from "@/lib/mock/team";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";

export default function TeamPendingInvitesPage() {
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  const rows = pendingInvitesTable().filter(
    (i) => i.status === "pending" || i.status === "expired"
  );

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-stone">
        Resend reminders or revoke outstanding links. Accepted invites roll off
        automatically in production — here they stay visible for demo.
      </p>

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[800px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-sand bg-warm/40">
              <th className="px-4 py-3 font-semibold text-forest">Invitee</th>
              <th className="px-3 py-3 font-semibold text-forest">Channel</th>
              <th className="px-3 py-3 font-semibold text-forest">Status</th>
              <th className="px-3 py-3 font-semibold text-forest">Expires</th>
              <th className="px-3 py-3 font-semibold text-forest">Last nudge</th>
              <th className="px-3 py-3 font-semibold text-forest">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => (
              <tr key={i.token} className="border-b border-sand/70">
                <td className="px-4 py-3">
                  <p className="font-medium text-forest">
                    {i.firstName} {i.lastName}
                  </p>
                  <p className="text-[12px] text-stone">{i.invitedEmail}</p>
                  {i.invitedPhone ? (
                    <p className="text-[12px] text-stone">{i.invitedPhone}</p>
                  ) : null}
                </td>
                <td className="px-3 py-3 text-stone">
                  {i.invitedPhone ? "Email + SMS" : "Email"}
                </td>
                <td className="px-3 py-3">
                  <Badge
                    tone={
                      i.status === "pending"
                        ? "warning"
                        : i.status === "expired"
                          ? "danger"
                          : "sand"
                    }
                  >
                    {i.status}
                  </Badge>
                </td>
                <td className="px-3 py-3 text-stone">
                  {new Date(i.expiresAt).toLocaleDateString(undefined, {
                    dateStyle: "medium",
                  })}
                </td>
                <td className="px-3 py-3 text-stone">
                  {i.lastNudgedAt
                    ? new Date(i.lastNudgedAt).toLocaleString(undefined, {
                        dateStyle: "short",
                        timeStyle: "short",
                      })
                    : "—"}
                </td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/invite/${i.token}`}>Open link</Link>
                    </Button>
                    {i.status === "pending" ? (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            resendInvite(i.token);
                            setTick((n) => n + 1);
                            toast({
                              tone: "success",
                              title: "Reminder queued",
                              description: "Mock nudge logged with timestamp.",
                            });
                          }}
                        >
                          Resend
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => {
                            revokeInvite(i.token);
                            setTick((n) => n + 1);
                            toast({
                              tone: "success",
                              title: "Invite revoked",
                              description: "Token invalidated in this browser.",
                            });
                          }}
                        >
                          Revoke
                        </Button>
                      </>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

    </div>
  );
}
