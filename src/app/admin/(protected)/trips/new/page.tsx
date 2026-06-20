import Link from "next/link";
import { TripForm } from "@/components/admin/trip-form";

export const metadata = { title: "New trip" };

export default function NewTripPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/admin"
        className="eyebrow inline-block mb-8 hover:text-foreground transition"
      >
        ← All trips
      </Link>
      <p className="eyebrow">Admin</p>
      <h1 className="mt-3 font-serif text-4xl tracking-tight">New trip</h1>
      <p className="mt-3 text-muted">
        Give it a name and the dates you travelled.
      </p>

      <div className="mt-10">
        <TripForm />
      </div>
    </div>
  );
}
