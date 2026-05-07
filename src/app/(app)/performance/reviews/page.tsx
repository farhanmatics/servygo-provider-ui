"use client";

import * as React from "react";
import { useAuth } from "@/lib/auth/auth-provider";
import {
  jobTitleForRating,
  ratingsForProvider,
  submitReviewResponse,
} from "@/lib/mock/performance";
import { Card } from "@/components/ui/card";
import { StarRating } from "@/components/ui/star-rating";
import { Segmented } from "@/components/ui/segmented";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

type StarFilter = "all" | "5" | "4" | "3" | "2" | "1";

export default function PerformanceReviewsPage() {
  const { user } = useAuth();
  const [filter, setFilter] = React.useState<StarFilter>("all");
  const [tick, setTick] = React.useState(0);
  const [draftById, setDraftById] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  if (!user) return null;

  let rows = ratingsForProvider(user.id);
  if (filter !== "all") {
    const n = parseInt(filter, 10) as 1 | 2 | 3 | 4 | 5;
    rows = rows.filter((r) => r.stars === n);
  }

  return (
    <div className="flex flex-col gap-5">
      <Segmented<StarFilter>
        ariaLabel="Filter by star rating"
        value={filter}
        onChange={setFilter}
        items={[
          { value: "all", label: "All" },
          { value: "5", label: "5★" },
          { value: "4", label: "4★" },
          { value: "3", label: "3★" },
          { value: "2", label: "2★" },
          { value: "1", label: "1★" },
        ]}
      />

      {rows.length === 0 ? (
        <Card className="p-8 text-center text-sm text-stone">
          No reviews in this filter yet.
        </Card>
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((r) => {
            const jobTitle = jobTitleForRating(r.jobId);
            return (
            <li key={r.id}>
              <Card className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <StarRating value={r.stars} />
                    <p className="mt-2 font-semibold text-forest">
                      {r.authorName}
                    </p>
                    <p className="text-[12px] text-stone">
                      {new Date(r.createdAt).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                      {jobTitle ? (
                        <>
                          {" · "}
                          <span className="text-mid">{jobTitle}</span>
                        </>
                      ) : null}
                    </p>
                  </div>
                </div>
                {r.comment ? (
                  <p className="mt-3 text-[15px] leading-relaxed text-stone">
                    {r.comment}
                  </p>
                ) : null}
                {r.tags && r.tags.length > 0 ? (
                  <p className="mt-2 text-[12px] text-mid">
                    {r.tags.join(" · ")}
                  </p>
                ) : null}

                {r.response ? (
                  <div className="mt-4 rounded-lg border border-sand bg-warm/40 px-3 py-2 text-sm">
                    <p className="font-semibold text-forest">Your reply</p>
                    <p className="mt-1 text-stone">{r.response}</p>
                    {r.respondedAt ? (
                      <p className="mt-1 text-[11px] text-mid">
                        {new Date(r.respondedAt).toLocaleString(undefined, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <div className="mt-4 border-t border-sand/70 pt-4">
                    <p className="text-[12px] font-semibold text-forest">
                      Respond (request — mock)
                    </p>
                    <Textarea
                      className="mt-2"
                      rows={3}
                      placeholder="Thank the customer or clarify context…"
                      value={draftById[r.id] ?? ""}
                      onChange={(e) =>
                        setDraftById((d) => ({
                          ...d,
                          [r.id]: e.target.value,
                        }))
                      }
                    />
                    <Button
                      type="button"
                      variant="primary"
                      className="mt-2"
                      onClick={() => {
                        const text = (draftById[r.id] ?? "").trim();
                        if (!text) {
                          toast({
                            tone: "gold",
                            title: "Add a message",
                            description: "Write something before sending.",
                          });
                          return;
                        }
                        const ok = submitReviewResponse(user.id, r.id, text);
                        if (!ok) {
                          toast({
                            tone: "danger",
                            title: "Could not send",
                            description: "Already replied or invalid review.",
                          });
                          return;
                        }
                        setDraftById((d) => {
                          const next = { ...d };
                          delete next[r.id];
                          return next;
                        });
                        setTick((n) => n + 1);
                        toast({
                          tone: "success",
                          title: "Reply saved",
                          description: "Shown on the review (mock, this tab only).",
                        });
                      }}
                    >
                      Post reply
                    </Button>
                  </div>
                )}
              </Card>
            </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
