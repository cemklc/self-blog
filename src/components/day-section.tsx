import { PhotoGallery, type GalleryItem } from "@/components/photo-gallery";
import { PlaceLink } from "@/components/place-link";
import { MarkdownBody } from "@/components/markdown-body";
import { Reveal } from "@/components/reveal";
import { dayNumberFor, formatDayShort } from "@/lib/dates";
import { getPublicPhotoUrl } from "@/lib/storage";
import type { DayWithChildren } from "@/lib/queries";

export function DaySection({
  day,
  tripStart,
}: {
  day: DayWithChildren;
  tripStart: string;
}) {
  const dayNum = dayNumberFor(tripStart, day.date);
  const items: GalleryItem[] = day.photos.flatMap((p) => {
    const src = getPublicPhotoUrl(p.storage_path);
    if (!src) return [];
    return [
      {
        src,
        width: p.width ?? 1600,
        height: p.height ?? 1067,
        alt: p.caption ?? day.title ?? "Photo",
        blurDataURL: p.blur_data_url ?? undefined,
      },
    ];
  });

  return (
    <section
      id={`day-${day.date}`}
      className="scroll-mt-24 py-20 sm:py-24"
    >
      <Reveal>
        <div className="mx-auto max-w-6xl px-6">
          <p className="eyebrow">
            Day {String(dayNum).padStart(2, "0")} · {formatDayShort(day.date)}
          </p>
          {day.title ? (
            <h2 className="mt-4 font-serif text-3xl sm:text-4xl tracking-tight leading-[1.1]">
              {day.title}
            </h2>
          ) : null}

          {day.body ? (
            <div className="mt-8">
              <MarkdownBody>{day.body}</MarkdownBody>
            </div>
          ) : null}

          {items.length > 0 ? (
            <div className="mt-12">
              <PhotoGallery items={items} />
            </div>
          ) : null}

          {day.places.length > 0 ? (
            <div className="mt-12">
              <p className="eyebrow mb-4">Places</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {day.places.map((p) => (
                  <PlaceLink key={p.id} place={p} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </Reveal>
    </section>
  );
}
