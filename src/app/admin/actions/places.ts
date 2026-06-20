"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import type { PlaceKind } from "@/lib/database.types";

const KINDS: ReadonlyArray<PlaceKind> = [
  "restaurant",
  "beach",
  "cafe",
  "bar",
  "hotel",
  "sight",
  "other",
];

export async function createPlace(
  dayId: string,
  tripSlug: string,
  date: string,
  formData: FormData
) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const kindRaw = String(formData.get("kind") ?? "other") as PlaceKind;
  const kind: PlaceKind = KINDS.includes(kindRaw) ? kindRaw : "other";
  const maps_url = String(formData.get("maps_url") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!name) return { ok: false, message: "Name is required." };
  if (!/^https?:\/\//.test(maps_url)) {
    return { ok: false, message: "Maps URL must be a valid http(s) URL." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const countRes = await supabase
    .from("places")
    .select("id", { count: "exact", head: true })
    .eq("day_id", dayId);
  const nextIndex = countRes.count ?? 0;

  const { error } = await supabase.from("places").insert({
    day_id: dayId,
    name,
    kind,
    maps_url,
    notes,
    order_index: nextIndex,
  });
  if (error) return { ok: false, message: error.message };

  revalidatePath(`/trips/${tripSlug}`);
  revalidatePath(`/admin/trips/${tripSlug}/days/${date}/edit`);
  return { ok: true };
}

export async function deletePlace(
  placeId: string,
  tripSlug: string,
  date: string
) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false };
  await supabase.from("places").delete().eq("id", placeId);
  revalidatePath(`/trips/${tripSlug}`);
  revalidatePath(`/admin/trips/${tripSlug}/days/${date}/edit`);
  return { ok: true };
}
