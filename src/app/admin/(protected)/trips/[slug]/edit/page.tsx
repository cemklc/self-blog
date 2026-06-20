import Link from "next/link";
import { notFound } from "next/navigation";
import { TripForm } from "@/components/admin/trip-form";
import { AddDayForm } from "@/components/admin/add-day-form";
import { DeleteTripButton } from "@/components/admin/delete-trip-button";
import { getTripBySlug } from "@/lib/queries";
import { formatDayLabel, dayNumberFor } from "@/lib/dates";

export const dynamic = "force-dynamic";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  return { title: `Edit · ${slug}` };
}

export default async function EditTripPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip) notFound();

  // Default-date for the "add day" form: next missing day in the range.
  const taken = new Set(trip.days.map((d) => d.date));
  const cursor = new Date(trip.start_date + "T12:00:00");
  const end = new Date(trip.end_date + "T12:00:00");
  let nextDate = trip.start_date;
  while (cursor <= end) {
    const iso = cursor.toISOString().slice(0, 10);
    if (!taken.has(iso)) {
      nextDate = iso;
      break;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <Link
        href="/admin"
        className="eyebrow inline-block mb-8 hover:text-foreground transition"
      >
        ← All trips
      </Link>
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Editing</p>
          <h1 className="mt-3 font-serif text-4xl tracking-tight">
            {trip.title}
          </h1>
        </div>
        <Link
          href={`/trips/${trip.slug}`}
          target="_blank"
          className="text-sm text-muted hover:text-accent transition"
        >
          View public page ↗
        </Link>
      </div>

      <section className="mt-12">
        <p className="eyebrow mb-5">Trip details</p>
        <TripForm trip={trip} />
      </section>

      <section className="mt-16">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Days</p>
            <h2 className="mt-2 font-serif text-2xl tracking-tight">
              {trip.days.length} day{trip.days.length === 1 ? "" : "s"}
            </h2>
          </div>
        </div>

        <div className="mt-6">
          <AddDayForm tripSlug={trip.slug} defaultDate={nextDate} />
        </div>

        {trip.days.length > 0 ? (
          <ul className="mt-8 divide-y divide-border/70 border-y border-border/70">
            {trip.days.map((d) => {
              const dayNum = dayNumberFor(trip.start_date, d.date);
              return (
                <li key={d.id}>
                  <Link
                    href={`/admin/trips/${trip.slug}/days/${d.date}/edit`}
                    className="group flex items-center justify-between gap-6 py-4"
                  >
                    <div>
                      <p className="eyebrow">
                        Day {String(dayNum).padStart(2, "0")} ·{" "}
                        {formatDayLabel(d.date)}
                      </p>
                      <p className="mt-1 font-serif text-xl tracking-tight group-hover:text-accent transition">
                        {d.title || (
                          <span className="italic text-muted">
                            (untitled day)
                          </span>
                        )}
                      </p>
                    </div>
                    <span className="text-sm text-muted">
                      {d.photos.length} photo{d.photos.length === 1 ? "" : "s"}
                      {" · "}
                      {d.places.length} place
                      {d.places.length === 1 ? "" : "s"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>

      <section className="mt-20 border-t border-border/60 pt-10">
        <p className="eyebrow mb-3 text-red-600 dark:text-red-400">
          Danger zone
        </p>
        <DeleteTripButton slug={trip.slug} title={trip.title} />
      </section>
    </div>
  );
}
