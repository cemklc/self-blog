import {
  Utensils,
  Waves,
  Coffee,
  Wine,
  BedDouble,
  Landmark,
  MapPin,
  type LucideIcon,
} from "lucide-react";
import type { Place, PlaceKind } from "@/lib/database.types";

const ICONS: Record<PlaceKind, LucideIcon> = {
  restaurant: Utensils,
  beach: Waves,
  cafe: Coffee,
  bar: Wine,
  hotel: BedDouble,
  sight: Landmark,
  other: MapPin,
};

const LABELS: Record<PlaceKind, string> = {
  restaurant: "Restaurant",
  beach: "Beach",
  cafe: "Café",
  bar: "Bar",
  hotel: "Hotel",
  sight: "Sight",
  other: "Place",
};

export function PlaceLink({ place }: { place: Place }) {
  const Icon = ICONS[place.kind] ?? MapPin;
  return (
    <a
      href={place.maps_url}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-start gap-3 rounded-md border border-border bg-surface px-4 py-3 transition hover:border-accent/60 hover:bg-accent/5"
    >
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-background text-accent">
        <Icon size={15} strokeWidth={1.75} />
      </span>
      <span className="flex flex-col">
        <span className="eyebrow">{LABELS[place.kind]}</span>
        <span className="mt-0.5 font-medium text-foreground group-hover:text-accent transition">
          {place.name}
        </span>
        {place.notes ? (
          <span className="mt-0.5 text-sm text-muted">{place.notes}</span>
        ) : null}
      </span>
    </a>
  );
}
