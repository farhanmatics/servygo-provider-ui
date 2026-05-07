"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";
import {
  parseBulkInviteText,
  submitBulkInvites,
  type BulkInviteRow,
} from "@/lib/mock/team";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

export default function TeamBulkInvitePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [text, setText] = React.useState(
    "Jamie,Nguyen,jamie.nguyen@example.com,+13065550199,Cleaner\nRavi,Singh,ravi@example.com,,Lawn tech"
  );
  const [rows, setRows] = React.useState<BulkInviteRow[]>([]);

  if (!user) return null;
  const adminId = user.id;

  function validate() {
    setRows(parseBulkInviteText(text));
  }

  function sendAll() {
    const parsed = rows.length ? rows : parseBulkInviteText(text);
    const valid = parsed.filter((r) => r.valid);
    if (valid.length === 0) {
      toast({
        tone: "gold",
        title: "Nothing valid to send",
        description: "Fix errors or paste CSV rows: First,Last,Email,Phone?,Title?",
      });
      return;
    }
    const n = submitBulkInvites(parsed, adminId);
    toast({
      tone: "success",
      title: "Invites queued",
      description: `${n} row(s) written to mock store.`,
    });
    router.push("/team/invites");
  }

  const display = rows.length ? rows : parseBulkInviteText(text);

  return (
    <div className="flex flex-col gap-5">
      <Card className="p-6">
        <h2 className="font-serif text-xl text-forest">Bulk invites (CSV)</h2>
        <p className="mt-2 text-sm text-stone">
          Paste rows: <code className="text-mid">First,Last,Email,Phone,Title</code>{" "}
          (phone/title optional). One person per line — we validate before
          send-all.
        </p>
        <Textarea
          className="mt-4 font-mono text-[13px]"
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={validate}>
            Validate rows
          </Button>
          <Button type="button" variant="primary" onClick={sendAll}>
            Send all valid
          </Button>
        </div>
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-sand bg-warm/40">
              <th className="px-3 py-2">#</th>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {display.map((r) => (
              <tr key={r.line} className="border-b border-sand/60">
                <td className="px-3 py-2 text-mid">{r.line}</td>
                <td className="px-3 py-2">
                  {r.firstName} {r.lastName}
                </td>
                <td className="px-3 py-2">{r.email}</td>
                <td className="px-3 py-2">
                  {r.valid ? (
                    <span className="text-[#0a7a0a]">OK</span>
                  ) : (
                    <span className="text-danger">{r.errors.join("; ")}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
