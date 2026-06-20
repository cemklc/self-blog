"use client";

import { useTransition } from "react";
import { Button } from "@/components/admin/button";
import { deleteDay } from "@/app/admin/actions/days";

export function DeleteDayButton({
  dayId,
  tripSlug,
  date,
}: {
  dayId: string;
  tripSlug: string;
  date: string;
}) {
  const [isPending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="danger"
      disabled={isPending}
      onClick={() => {
        if (!confirm(`Delete day ${date}? Photos and places will be removed.`))
          return;
        startTransition(async () => {
          await deleteDay(dayId, tripSlug);
        });
      }}
    >
      {isPending ? "Deleting…" : "Delete day"}
    </Button>
  );
}
