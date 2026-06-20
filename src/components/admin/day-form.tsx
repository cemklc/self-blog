"use client";

import { useState, useTransition } from "react";
import { Field, TextInput, TextArea } from "@/components/admin/field";
import { Button } from "@/components/admin/button";
import { updateDay } from "@/app/admin/actions/days";
import type { Day } from "@/lib/database.types";

type Props = {
  day: Day;
  tripSlug: string;
};

export function DayForm({ day, tripSlug }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      action={(fd) => {
        startTransition(async () => {
          const res = await updateDay(day.id, tripSlug, day.date, fd);
          setMessage(res.message ?? null);
          if (res.ok) setTimeout(() => setMessage(null), 2500);
        });
      }}
      className="space-y-5"
    >
      <Field
        label="Day title"
        hint="e.g. “Kyoto temples & matcha”."
      >
        <TextInput
          name="title"
          defaultValue={day.title ?? ""}
          placeholder="Day title"
        />
      </Field>
      <Field
        label="Body"
        hint="Markdown supported (headings, lists, links, *italics*, **bold**)."
      >
        <TextArea
          name="body"
          defaultValue={day.body ?? ""}
          rows={14}
          placeholder="Write about the day…"
        />
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : "Save day"}
        </Button>
        {message ? (
          <span className="text-sm text-accent">{message}</span>
        ) : null}
      </div>
    </form>
  );
}
