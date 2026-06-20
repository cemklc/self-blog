"use client";

import { useActionState } from "react";
import { Field, TextInput, TextArea } from "@/components/admin/field";
import { Button } from "@/components/admin/button";
import {
  createTrip,
  updateTrip,
  type ActionResult,
} from "@/app/admin/actions/trips";
import type { Trip } from "@/lib/database.types";

const initialState: ActionResult | null = null;

export function TripForm({ trip }: { trip?: Trip }) {
  const action = trip
    ? updateTrip.bind(null, trip.slug)
    : (createTrip as (
        prev: ActionResult | null,
        fd: FormData
      ) => Promise<ActionResult>);

  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="grid gap-6 sm:max-w-2xl">
      <Field label="Title">
        <TextInput
          name="title"
          required
          defaultValue={trip?.title ?? ""}
          placeholder="e.g. Japan, Spring 2026"
          autoFocus={!trip}
        />
      </Field>

      <Field
        label="Slug"
        hint="Used in the URL. Leave blank to derive from the title."
      >
        <TextInput
          name="slug"
          defaultValue={trip?.slug ?? ""}
          placeholder="japan-2026-spring"
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Start date">
          <TextInput
            type="date"
            name="start_date"
            required
            defaultValue={trip?.start_date ?? ""}
          />
        </Field>
        <Field label="End date">
          <TextInput
            type="date"
            name="end_date"
            required
            defaultValue={trip?.end_date ?? ""}
          />
        </Field>
      </div>

      <Field label="Summary" hint="A few lines shown on the hero and cards.">
        <TextArea
          name="summary"
          defaultValue={trip?.summary ?? ""}
          rows={4}
          placeholder="A short, atmospheric description…"
        />
      </Field>

      {state?.message ? (
        <p
          className={`text-sm ${
            state.ok ? "text-accent" : "text-red-600 dark:text-red-400"
          }`}
        >
          {state.message}
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : trip ? "Save changes" : "Create trip"}
        </Button>
      </div>
    </form>
  );
}
