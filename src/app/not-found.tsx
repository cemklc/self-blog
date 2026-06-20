import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-6 py-24">
        <div className="max-w-md text-center">
          <p className="eyebrow">404</p>
          <h1 className="mt-5 font-serif text-5xl tracking-tight leading-tight">
            Off the <em className="text-accent not-italic">map</em>.
          </h1>
          <p className="mt-5 text-muted leading-relaxed">
            We couldn&rsquo;t find what you&rsquo;re looking for. Maybe it
            moved, or maybe it never existed.
          </p>
          <Link
            href="/"
            className="mt-8 inline-block rounded-md bg-foreground px-5 py-2.5 text-sm font-medium text-background transition hover:bg-accent"
          >
            Back to all trips
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
