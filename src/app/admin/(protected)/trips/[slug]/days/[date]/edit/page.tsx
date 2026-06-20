import Link from "next/link";
import { notFound } from "next/navigation";
import { DayForm } from "@/components/admin/day-form";
import { PhotoUploader } from "@/components/admin/photo-uploader";
import { PhotoGridAdmin } from "@/components/admin/photo-grid";
import { PlacesEditor } from "@/components/admin/places-editor";
import { DeleteDayButton } from "@/components/admin/delete-day-button";
import { getTripBySlug } from "@/lib/queries";
import { formatDayLabel, dayNumberFor } from "@/lib/dates";

export const dynamic = "force-dynamic";

type Params = { slug: string; date: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug, date } = await params;
  return { title: `Day ${date} · ${slug}` };
}

export default async function EditDayPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug, date } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip) notFound();
  const day = trip.days.find((d) => d.date === date);
  if (!day) notFound();

  const dayNum = dayNumberFor(trip.start_date, day.date);

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <Link
        href={`/admin/trips/${slug}/edit`}
        className="eyebrow inline-block mb-8 hover:text-foreground transition"
      >
        ← {trip.title}
      </Link>
      <p className="eyebrow">
        Day {String(dayNum).padStart(2, "0")} · {formatDayLabel(day.date)}
      </p>
      <h1 className="mt-3 font-serif text-4xl tracking-tight">
        {day.title || (
          <span className="italic text-muted">(untitled day)</span>
        )}
      </h1>

      <section className="mt-10">
        <p className="eyebrow mb-5">Story</p>
        <DayForm day={day} tripSlug={trip.slug} />
      </section>

      <section className="mt-16">
        <p className="eyebrow mb-5">Photos</p>
        <PhotoUploader
          dayId={day.id}
          tripSlug={trip.slug}
          date={day.date}
        />
        <div className="mt-6">
          <PhotoGridAdmin
            photos={day.photos}
            tripSlug={trip.slug}
            date={day.date}
            currentCoverPath={trip.cover_path}
          />
        </div>
      </section>

      <section className="mt-16">
        <p className="eyebrow mb-5">Places</p>
        <PlacesEditor
          places={day.places}
          dayId={day.id}
          tripSlug={trip.slug}
          date={day.date}
        />
      </section>

      <section className="mt-20 border-t border-border/60 pt-10">
        <p className="eyebrow mb-3 text-red-600 dark:text-red-400">
          Danger zone
        </p>
        <DeleteDayButton
          dayId={day.id}
          tripSlug={trip.slug}
          date={day.date}
        />
      </section>
    </div>
  );
}
