"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { Trash2, ImageIcon } from "lucide-react";
import { deletePhoto } from "@/app/admin/actions/photos";
import { setTripCover } from "@/app/admin/actions/trips";
import type { Photo } from "@/lib/database.types";

type Props = {
  photos: Photo[];
  tripSlug: string;
  date: string;
  currentCoverPath: string | null;
};

export function PhotoGridAdmin({
  photos,
  tripSlug,
  date,
  currentCoverPath,
}: Props) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  if (photos.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
        No photos yet — add some above.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {photos.map((photo) => {
        const url = getStorageUrl(photo.storage_path);
        const isCover = photo.storage_path === currentCoverPath;
        return (
          <div
            key={photo.id}
            className={`group relative aspect-square overflow-hidden rounded-md bg-muted-soft ring-2 ${
              isCover ? "ring-accent" : "ring-transparent"
            }`}
          >
            {url ? (
              <Image
                src={url}
                alt={photo.caption ?? ""}
                fill
                sizes="(min-width: 768px) 25vw, 50vw"
                className="object-cover"
              />
            ) : null}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/80 to-transparent p-2 opacity-0 transition group-hover:opacity-100">
              <button
                type="button"
                title={isCover ? "Current cover" : "Set as trip cover"}
                onClick={() => {
                  startTransition(async () => {
                    await setTripCover(
                      tripSlug,
                      isCover ? null : photo.storage_path
                    );
                  });
                }}
                className="rounded bg-white/90 px-2 py-1 text-xs font-medium text-black hover:bg-white"
              >
                <ImageIcon
                  size={12}
                  strokeWidth={2}
                  className="inline-block mr-1"
                />
                {isCover ? "Cover" : "Cover"}
              </button>
              <button
                type="button"
                title="Delete photo"
                disabled={pendingId === photo.id}
                onClick={() => {
                  if (!confirm("Delete this photo?")) return;
                  setPendingId(photo.id);
                  startTransition(async () => {
                    await deletePhoto(photo.id, tripSlug, date);
                    setPendingId(null);
                  });
                }}
                className="rounded bg-red-600/90 px-2 py-1 text-xs font-medium text-white hover:bg-red-600 disabled:opacity-60"
              >
                <Trash2 size={12} strokeWidth={2} />
              </button>
            </div>
            {isCover ? (
              <span className="absolute left-2 top-2 rounded bg-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                Cover
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function getStorageUrl(path: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base}/storage/v1/object/public/photos/${path}`;
}
