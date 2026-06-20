import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Day, Photo, Place, Trip } from "@/lib/database.types";

export type TripWithCounts = Trip & { day_count: number };

export type DayWithChildren = Day & {
  photos: Photo[];
  places: Place[];
};

export type TripDetail = Trip & { days: DayWithChildren[] };

export async function getTrips(): Promise<TripWithCounts[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const res = await supabase
    .from("trips")
    .select("*, days(id)")
    .order("start_date", { ascending: false });
  if (res.error) {
    console.error("getTrips:", res.error.message);
    return [];
  }
  const rows = (res.data ?? []) as Array<Trip & { days: { id: string }[] }>;
  return rows.map(({ days, ...trip }) => ({
    ...trip,
    day_count: days?.length ?? 0,
  }));
}

export async function getTripBySlug(slug: string): Promise<TripDetail | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const tripRes = await supabase
    .from("trips")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (tripRes.error) {
    console.error("getTripBySlug.trip:", tripRes.error.message);
    return null;
  }
  const trip = tripRes.data as Trip | null;
  if (!trip) return null;

  const daysRes = await supabase
    .from("days")
    .select("*, photos(*), places(*)")
    .eq("trip_id", trip.id)
    .order("date", { ascending: true });
  if (daysRes.error) {
    console.error("getTripBySlug.days:", daysRes.error.message);
    return { ...trip, days: [] };
  }

  const rows = (daysRes.data ?? []) as Array<
    Day & { photos: Photo[]; places: Place[] }
  >;
  const sorted: DayWithChildren[] = rows.map((day) => ({
    ...day,
    photos: [...(day.photos ?? [])].sort(
      (a, b) => a.order_index - b.order_index
    ),
    places: [...(day.places ?? [])].sort(
      (a, b) => a.order_index - b.order_index
    ),
  }));

  return { ...trip, days: sorted };
}

export async function getTripSlugs(): Promise<string[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const res = await supabase.from("trips").select("slug");
  if (res.error) return [];
  return ((res.data ?? []) as Array<{ slug: string }>).map((t) => t.slug);
}
