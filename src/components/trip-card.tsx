import Image from "next/image";
import Link from "next/link";
import { formatRange } from "@/lib/dates";
import { getPublicPhotoUrl } from "@/lib/storage";
import type { TripWithCounts } from "@/lib/queries";

export function TripCard({ trip }: { trip: TripWithCounts }) {
  const cover = getPublicPhotoUrl(trip.cover_path);

  return (
    <Link
      href={`/trips/${trip.slug}`}
      className="group block"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-muted-soft">
        {cover ? (
          <Image
            src={cover}
            alt={trip.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-serif text-3xl italic text-muted">
            {trip.title.charAt(0)}
          </div>
        )}
      </div>
      <div className="mt-5">
        <p className="eyebrow">{formatRange(trip.start_date, trip.end_date)}</p>
        <h2 className="mt-2 font-serif text-2xl leading-tight tracking-tight group-hover:text-accent transition">
          {trip.title}
        </h2>
        {trip.summary ? (
          <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-muted">
            {trip.summary}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
