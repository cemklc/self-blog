import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { DaySection } from "@/components/day-section";
import { getTripBySlug } from "@/lib/queries";
import { getPublicPhotoUrl } from "@/lib/storage";
import { formatRange } from "@/lib/dates";

export const dynamic = "force-dynamic";

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip) return { title: "Not found" };
  return {
    title: trip.title,
    description: trip.summary ?? `A travel journal from ${trip.title}.`,
  };
}

export default async function TripPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip) notFound();

  const cover = getPublicPhotoUrl(trip.cover_path);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative h-[70vh] min-h-[460px] w-full overflow-hidden bg-muted-soft">
          {cover ? (
            <Image
              src={cover}
              alt={trip.title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/0 to-black/70" />
          <div className="absolute inset-x-0 bottom-0 px-6 pb-14 sm:pb-20">
            <div className="mx-auto max-w-6xl text-white">
              <p
                className="eyebrow"
                style={{ color: "rgba(255,255,255,0.75)" }}
              >
                {formatRange(trip.start_date, trip.end_date)}
              </p>
              <h1 className="mt-3 font-serif text-5xl sm:text-7xl lg:text-8xl tracking-tight leading-[1.02] drop-shadow-sm">
                {trip.title}
              </h1>
              {trip.summary ? (
                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85">
                  {trip.summary}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        {/* Days */}
        {trip.days.length === 0 ? (
          <section className="mx-auto max-w-6xl px-6 py-24">
            <p className="font-serif text-2xl italic text-muted">
              Days for this trip haven&rsquo;t been added yet.
            </p>
          </section>
        ) : (
          <div className="divide-y divide-border/60">
            {trip.days.map((day) => (
              <DaySection key={day.id} day={day} tripStart={trip.start_date} />
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
