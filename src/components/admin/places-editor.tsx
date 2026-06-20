"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Field, TextInput, Select } from "@/components/admin/field";
import { Button } from "@/components/admin/button";
import { createPlace, deletePlace } from "@/app/admin/actions/places";
import type { Place, PlaceKind } from "@/lib/database.types";

const KIND_OPTIONS: { value: PlaceKind; label: string }[] = [
  { value: "restaurant", label: "Restaurant" },
  { value: "beach", label: "Beach" },
  { value: "cafe", label: "Café" },
  { value: "bar", label: "Bar" },
  { value: "hotel", label: "Hotel" },
  { value: "sight", label: "Sight" },
  { value: "other", label: "Other" },
];

type Props = {
  places: Place[];
  dayId: string;
  tripSlug: string;
  date: string;
};

export function PlacesEditor({ places, dayId, tripSlug, date }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  return (
    <div className="space-y-6">
      {places.length > 0 ? (
        <ul className="divide-y divide-border/70 border-y border-border/70">
          {places.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-4 py-3 text-sm"
            >
              <span className="eyebrow w-20 shrink-0">{p.kind}</span>
              <div className="min-w-0 flex-1">
                <a
                  href={p.maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground hover:text-accent transition"
                >
                  {p.name}
                </a>
                {p.notes ? (
                  <p className="text-xs text-muted">{p.notes}</p>
                ) : null}
              </div>
              <button
                type="button"
                title="Delete"
                onClick={() => {
                  if (!confirm(`Delete "${p.name}"?`)) return;
                  startTransition(async () => {
                    await deletePlace(p.id, tripSlug, date);
                  });
                }}
                className="rounded p-2 text-muted hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
              >
                <Trash2 size={14} strokeWidth={1.75} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-md border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
          No places yet.
        </p>
      )}

      <form
        action={async (fd) => {
          setError(null);
          const res = await createPlace(dayId, tripSlug, date, fd);
          if (!res.ok) setError(res.message ?? "Could not save place.");
          else {
            // reset
            (document.getElementById("new-place-form") as HTMLFormElement)?.reset();
          }
        }}
        id="new-place-form"
        className="rounded-md border border-border bg-surface p-4 space-y-4"
      >
        <p className="eyebrow">Add a place</p>
        <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
          <Field label="Name">
            <TextInput name="name" required placeholder="Café Loustic" />
          </Field>
          <Field label="Kind">
            <Select name="kind" defaultValue="restaurant">
              {KIND_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Google Maps URL">
          <TextInput
            name="maps_url"
            type="url"
            required
            placeholder="https://maps.app.goo.gl/…"
          />
        </Field>
        <Field label="Notes (optional)">
          <TextInput name="notes" placeholder="The flat white was a highlight." />
        </Field>
        {error ? (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : null}
        <div>
          <Button type="submit" variant="secondary">
            Add place
          </Button>
        </div>
      </form>
    </div>
  );
}
