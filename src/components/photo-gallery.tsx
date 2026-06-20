"use client";

import Image from "next/image";
import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";

export type GalleryItem = {
  src: string;
  width: number;
  height: number;
  alt: string;
  blurDataURL?: string;
};

export function PhotoGallery({ items }: { items: GalleryItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (items.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        {items.map((item, i) => {
          const isPortrait = item.height > item.width;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setOpenIndex(i)}
              className={`group relative overflow-hidden rounded-md bg-muted-soft ${
                isPortrait ? "aspect-[3/4]" : "aspect-[4/3]"
              }`}
              aria-label={`Open photo ${i + 1}`}
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
                placeholder={item.blurDataURL ? "blur" : "empty"}
                blurDataURL={item.blurDataURL}
                className="object-cover transition duration-500 group-hover:scale-[1.02]"
              />
            </button>
          );
        })}
      </div>
      <Lightbox
        open={openIndex !== null}
        index={openIndex ?? 0}
        close={() => setOpenIndex(null)}
        slides={items.map((it) => ({
          src: it.src,
          alt: it.alt,
          width: it.width,
          height: it.height,
        }))}
        styles={{ container: { backgroundColor: "rgba(15, 14, 12, 0.96)" } }}
        controller={{ closeOnBackdropClick: true }}
      />
    </>
  );
}
