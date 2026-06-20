"use client";

import { useTransition } from "react";
import { Button } from "@/components/admin/button";
import { deleteTrip } from "@/app/admin/actions/trips";

export function DeleteTripButton({ slug, title }: { slug: string; title: string }) {
  const [isPending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="danger"
      disabled={isPending}
      onClick={() => {
        if (
          !confirm(
            `Delete "${title}"? This removes all of its days, photos, and places. This cannot be undone.`
          )
        )
          return;
        startTransition(async () => {
          await deleteTrip(slug);
        });
      }}
    >
      {isPending ? "Deleting…" : "Delete trip"}
    </Button>
  );
}
