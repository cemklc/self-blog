"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";

export type DayActionResult = { ok: boolean; message?: string };

export async function createDay(
  tripSlug: string,
  formData: FormData
): Promise<DayActionResult> {
  await requireAdmin();
  const date = String(formData.get("date") ?? "").trim();
  if (!date) return { ok: false, message: "Date is required." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const trip = await supabase
    .from("trips")
    .select("id, start_date, end_date")
    .eq("slug", tripSlug)
    .maybeSingle();
  if (trip.error || !trip.data) {
    return { ok: false, message: "Trip not found." };
  }
  const t = trip.data as { id: string; start_date: string; end_date: string };
  if (date < t.start_date || date > t.end_date) {
    return {
      ok: false,
      message: `Date must be between ${t.start_date} and ${t.end_date}.`,
    };
  }

  const { error } = await supabase.from("days").insert({
    trip_id: t.id,
    date,
    title: null,
    body: null,
  });
  if (error) return { ok: false, message: error.message };

  revalidatePath(`/admin/trips/${tripSlug}/edit`);
  revalidatePath(`/trips/${tripSlug}`);
  redirect(`/admin/trips/${tripSlug}/days/${date}/edit`);
}

export async function updateDay(
  dayId: string,
  tripSlug: string,
  date: string,
  formData: FormData
): Promise<DayActionResult> {
  await requireAdmin();
  const title = String(formData.get("title") ?? "").trim() || null;
  const body = String(formData.get("body") ?? "").trim() || null;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const { error } = await supabase
    .from("days")
    .update({ title, body })
    .eq("id", dayId);
  if (error) return { ok: false, message: error.message };

  revalidatePath(`/trips/${tripSlug}`);
  revalidatePath(`/admin/trips/${tripSlug}/edit`);
  revalidatePath(`/admin/trips/${tripSlug}/days/${date}/edit`);
  return { ok: true, message: "Saved." };
}

export async function deleteDay(dayId: string, tripSlug: string) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return;
  await supabase.from("days").delete().eq("id", dayId);
  revalidatePath(`/trips/${tripSlug}`);
  revalidatePath(`/admin/trips/${tripSlug}/edit`);
  redirect(`/admin/trips/${tripSlug}/edit`);
}
