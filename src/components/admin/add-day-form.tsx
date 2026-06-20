"use client";

import { useState, useTransition } from "react";
import { Field, TextInput } from "@/components/admin/field";
import { Button } from "@/components/admin/button";
import { createDay } from "@/app/admin/actions/days";

export function AddDayForm({
  tripSlug,
  defaultDate,
}: {
  tripSlug: string;
  defaultDate: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      action={(fd) => {
        setError(null);
        startTransition(async () => {
          const res = await createDay(tripSlug, fd);
          if (!res.ok) setError(res.message ?? "Could not add day.");
        });
      }}
      className="rounded-md border border-border bg-surface p-4"
    >
      <p className="eyebrow mb-3">Add a day</p>
      <div className="flex items-end gap-3">
        <Field label="Date">
          <TextInput
            type="date"
            name="date"
            required
            defaultValue={defaultDate}
          />
        </Field>
        <Button type="submit" variant="secondary" disabled={isPending}>
          {isPending ? "Adding…" : "Add day"}
        </Button>
      </div>
      {error ? (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>
      ) : null}
    </form>
  );
}
