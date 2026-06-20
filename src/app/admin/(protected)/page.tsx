import Link from "next/link";
import Image from "next/image";
import { getTrips } from "@/lib/queries";
import { getPublicPhotoUrl } from "@/lib/storage";
import { formatRange } from "@/lib/dates";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin" };

export default async function AdminHome() {
  const trips = await getTrips();

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="mt-3 font-serif text-4xl tracking-tight">Trips</h1>
        </div>
        <Link
          href="/admin/trips/new"
          className="rounded-md bg-foreground px-4 py-2.5 text-sm font-medium text-background transition hover:bg-accent"
        >
          New trip
        </Link>
      </div>

      {trips.length === 0 ? (
        <div className="mt-12 rounded-md border border-dashed border-border px-6 py-20 text-center">
          <p className="font-serif text-2xl italic text-muted">
            No trips yet.
          </p>
          <p className="mt-2 text-sm text-muted">
            Start with{" "}
            <Link
              href="/admin/trips/new"
              className="text-accent underline underline-offset-4"
            >
              your first trip
            </Link>
            .
          </p>
        </div>
      ) : (
        <ul className="mt-12 divide-y divide-border/70 border-y border-border/70">
          {trips.map((trip) => {
            const cover = getPublicPhotoUrl(trip.cover_path);
            return (
              <li key={trip.id}>
                <Link
                  href={`/admin/trips/${trip.slug}/edit`}
                  className="group flex items-center gap-5 py-5"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted-soft">
                    {cover ? (
                      <Image
                        src={cover}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-serif text-2xl text-muted">
                        {trip.title.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="eyebrow">
                      {formatRange(trip.start_date, trip.end_date)} ·{" "}
                      {trip.day_count} day{trip.day_count === 1 ? "" : "s"}
                    </p>
                    <h2 className="mt-1 font-serif text-2xl tracking-tight group-hover:text-accent transition">
                      {trip.title}
                    </h2>
                  </div>
                  <span className="text-sm text-muted group-hover:text-accent transition">
                    Edit →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
