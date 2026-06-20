"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth";

export type AttachPhotoInput = {
  day_id: string;
  storage_path: string;
  width: number;
  height: number;
  caption?: string | null;
  trip_slug: string;
  date: string;
};

export async function attachPhoto(input: AttachPhotoInput) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const countRes = await supabase
    .from("photos")
    .select("id", { count: "exact", head: true })
    .eq("day_id", input.day_id);

  const nextIndex = countRes.count ?? 0;

  const { error } = await supabase.from("photos").insert({
    day_id: input.day_id,
    storage_path: input.storage_path,
    width: input.width,
    height: input.height,
    caption: input.caption ?? null,
    blur_data_url: null,
    order_index: nextIndex,
  });
  if (error) return { ok: false, message: error.message };

  revalidatePath(`/trips/${input.trip_slug}`);
  revalidatePath(`/admin/trips/${input.trip_slug}/days/${input.date}/edit`);
  return { ok: true };
}

export async function updatePhotoCaption(
  photoId: string,
  caption: string,
  tripSlug: string,
  date: string
) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false };
  await supabase
    .from("photos")
    .update({ caption: caption.trim() || null })
    .eq("id", photoId);
  revalidatePath(`/trips/${tripSlug}`);
  revalidatePath(`/admin/trips/${tripSlug}/days/${date}/edit`);
  return { ok: true };
}

export async function deletePhoto(
  photoId: string,
  tripSlug: string,
  date: string
) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false };

  const photo = await supabase
    .from("photos")
    .select("storage_path")
    .eq("id", photoId)
    .maybeSingle();
  const storagePath = (photo.data as { storage_path: string } | null)
    ?.storage_path;

  if (storagePath) {
    try {
      const admin = createSupabaseAdminClient();
      await admin.storage.from("photos").remove([storagePath]);
    } catch (e) {
      console.error("deletePhoto storage:", e);
    }
  }

  await supabase.from("photos").delete().eq("id", photoId);
  revalidatePath(`/trips/${tripSlug}`);
  revalidatePath(`/admin/trips/${tripSlug}/days/${date}/edit`);
  return { ok: true };
}

export async function reorderPhotos(
  tripSlug: string,
  date: string,
  orderedIds: string[]
) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false };

  await Promise.all(
    orderedIds.map((id, i) =>
      supabase.from("photos").update({ order_index: i }).eq("id", id)
    )
  );
  revalidatePath(`/trips/${tripSlug}`);
  revalidatePath(`/admin/trips/${tripSlug}/days/${date}/edit`);
  return { ok: true };
}
