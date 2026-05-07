"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, FileBadge } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-provider";
import { groupDocumentsForShelf } from "@/lib/mock/documents";
import { Card } from "@/components/ui/card";
import { DocumentStatusChip } from "@/components/ui/document-status-chip";
import { Button } from "@/components/ui/button";

export default function DocumentsShelfPage() {
  const { persona, user } = useAuth();
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    const h = () => setTick((n) => n + 1);
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  void tick;

  if (!persona || !user) return null;

  const groups = groupDocumentsForShelf(persona, user.id);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-stone">
          {groups.reduce((n, g) => n + g.docs.length, 0)} documents in your
          workspace
          {persona === "company" ? " (includes team uploads)" : ""}.
        </p>
        <Button asChild variant="primary">
          <Link href="/documents/new">Upload new</Link>
        </Button>
      </div>

      {groups.map(({ section, title, docs }) => (
        <section key={section} className="flex flex-col gap-3">
          <h2 className="font-serif text-lg text-forest">{title}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {docs.map((d) => (
              <li key={d.id}>
                <Link href={`/documents/${d.id}`} className="block h-full">
                  <Card className="group flex h-full flex-col p-4 transition-colors hover:border-gold/50">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileBadge className="h-4 w-4 shrink-0 text-mid" />
                        <span className="truncate font-medium text-forest">
                          {d.label}
                        </span>
                      </div>
                      <DocumentStatusChip status={d.status} />
                    </div>
                    {d.expiresAt ? (
                      <p className="mt-2 text-[12px] text-stone">
                        Expires{" "}
                        {new Date(d.expiresAt).toLocaleDateString(undefined, {
                          dateStyle: "medium",
                        })}
                      </p>
                    ) : (
                      <p className="mt-2 text-[12px] text-stone">
                        No expiry on file
                      </p>
                    )}
                    <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-gold group-hover:underline">
                      Open
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
