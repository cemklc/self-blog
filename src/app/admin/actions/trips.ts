"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/slug";

export type ActionResult = { ok: boolean; message?: string; slug?: string };

function parseForm(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();
  const start_date = String(formData.get("start_date") ?? "").trim();
  const end_date = String(formData.get("end_date") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim() || null;

  if (!title) return { error: "Title is required." } as const;
  if (!start_date || !end_date) {
    return { error: "Both start and end dates are required." } as const;
  }
  if (end_date < start_date) {
    return { error: "End date must be on or after start date." } as const;
  }

  const slug = slugify(slugInput || title) || slugify(start_date);
  if (!slug) return { error: "Could not derive a valid slug." } as const;

  return { title, slug, start_date, end_date, summary } as const;
}

export async function createTrip(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = parseForm(formData);
  if ("error" in parsed) return { ok: false, message: parsed.error };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const { error } = await supabase.from("trips").insert({
    title: parsed.title,
    slug: parsed.slug,
    start_date: parsed.start_date,
    end_date: parsed.end_date,
    summary: parsed.summary,
  });
  if (error) return { ok: false, message: error.message };

  revalidatePath("/");
  revalidatePath("/admin");
  redirect(`/admin/trips/${parsed.slug}/edit`);
}

export async function updateTrip(
  currentSlug: string,
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = parseForm(formData);
  if ("error" in parsed) return { ok: false, message: parsed.error };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const { error } = await supabase
    .from("trips")
    .update({
      title: parsed.title,
      slug: parsed.slug,
      start_date: parsed.start_date,
      end_date: parsed.end_date,
      summary: parsed.summary,
    })
    .eq("slug", currentSlug);
  if (error) return { ok: false, message: error.message };

  revalidatePath("/");
  revalidatePath(`/trips/${currentSlug}`);
  revalidatePath(`/trips/${parsed.slug}`);
  revalidatePath("/admin");

  if (parsed.slug !== currentSlug) {
    redirect(`/admin/trips/${parsed.slug}/edit`);
  }
  return { ok: true, message: "Saved.", slug: parsed.slug };
}

export async function setTripCover(slug: string, storagePath: string | null) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return;
  await supabase.from("trips").update({ cover_path: storagePath }).eq("slug", slug);
  revalidatePath("/");
  revalidatePath(`/trips/${slug}`);
  revalidatePath(`/admin/trips/${slug}/edit`);
}

export async function deleteTrip(slug: string) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return;
  await supabase.from("trips").delete().eq("slug", slug);
  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin");
}
