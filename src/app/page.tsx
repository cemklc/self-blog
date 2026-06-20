import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TripCard } from "@/components/trip-card";
import { getTrips } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function Home() {
  const trips = await getTrips();

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 pt-20 pb-12 sm:pt-28">
          <p className="eyebrow">A travel journal</p>
          <h1 className="mt-5 font-serif text-5xl sm:text-6xl lg:text-7xl tracking-tight leading-[1.02]">
            Slow stories from{" "}
            <em className="text-accent not-italic">far away</em>.
          </h1>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-muted">
            Trips, days, photographs, and the occasional café worth
            remembering — collected here, kept simple.
          </p>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-24 sm:pb-32">
          {trips.length === 0 ? (
            <div className="rounded-md border border-dashed border-border px-6 py-20 text-center">
              <p className="font-serif text-2xl italic text-muted">
                No trips yet.
              </p>
              <p className="mt-3 text-sm text-muted">
                Sign in at{" "}
                <a
                  href="/admin/login"
                  className="text-accent underline underline-offset-4"
                >
                  /admin/login
                </a>{" "}
                to add the first one.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-16">
              {trips.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
