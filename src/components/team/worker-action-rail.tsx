"use client";

import Link from "next/link";
import {
  BarChart2,
  Briefcase,
  CalendarClock,
  FileBadge,
  MessageSquare,
  UserX,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function WorkerActionRail({ workerId }: { workerId: string }) {
  return (
    <Card className="sticky top-24 h-fit space-y-2 p-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-stone">
        Actions
      </p>
      <Button asChild variant="primary" className="w-full justify-start gap-2">
        <Link href={`/schedule/workers/${workerId}/assign`}>
          <Briefcase className="h-4 w-4" />
          Assign job
        </Link>
      </Button>
      <Button asChild variant="outline" className="w-full justify-start gap-2">
        <Link href="/messages">
          <MessageSquare className="h-4 w-4" />
          Message
        </Link>
      </Button>
      <Button asChild variant="outline" className="w-full justify-start gap-2">
        <Link href={`/team/${workerId}/schedule`}>
          <CalendarClock className="h-4 w-4" />
          Edit schedule
        </Link>
      </Button>
      <Button asChild variant="outline" className="w-full justify-start gap-2">
        <Link href={`/team/${workerId}/performance`}>
          <BarChart2 className="h-4 w-4" />
          Performance
        </Link>
      </Button>
      <Button asChild variant="outline" className="w-full justify-start gap-2">
        <Link href={`/team/${workerId}/documents`}>
          <FileBadge className="h-4 w-4" />
          Documents
        </Link>
      </Button>
      <Button asChild variant="outline" className="w-full justify-start gap-2">
        <Link href={`/team/${workerId}/suspend`}>
          <UserX className="h-4 w-4" />
          Suspend
        </Link>
      </Button>
      <Button asChild variant="danger" className="w-full justify-start gap-2">
        <Link href={`/team/${workerId}/remove`}>
          <UserX className="h-4 w-4" />
          Remove
        </Link>
      </Button>
    </Card>
  );
}
