"use client";

import { useState, useRef, useTransition } from "react";
import imageCompression from "browser-image-compression";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { attachPhoto } from "@/app/admin/actions/photos";
import { Button } from "@/components/admin/button";

type Props = {
  dayId: string;
  tripSlug: string;
  date: string;
};

function randomId() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 16);
}

async function getImageDimensions(file: File | Blob) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      URL.revokeObjectURL(url);
      resolve(dims);
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

export function PhotoUploader({ dayId, tripSlug, date }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleFiles(files: FileList) {
    setError(null);
    const supabase = createSupabaseBrowserClient();
    const list = Array.from(files);
    setProgress({ current: 0, total: list.length });

    for (let i = 0; i < list.length; i++) {
      const file = list[i];
      try {
        const compressed = await imageCompression(file, {
          maxWidthOrHeight: 1600,
          maxSizeMB: 1.2,
          useWebWorker: true,
          fileType: "image/jpeg",
          initialQuality: 0.85,
        });
        const { width, height } = await getImageDimensions(compressed);
        const path = `${tripSlug}/${date}/${randomId()}.jpg`;
        const { error: upErr } = await supabase.storage
          .from("photos")
          .upload(path, compressed, {
            contentType: "image/jpeg",
            cacheControl: "31536000",
            upsert: false,
          });
        if (upErr) throw new Error(upErr.message);

        const res = await attachPhoto({
          day_id: dayId,
          storage_path: path,
          width,
          height,
          trip_slug: tripSlug,
          date,
        });
        if (!res.ok) throw new Error(res.message ?? "Failed to attach photo.");
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Upload failed.";
        setError(msg);
        setProgress(null);
        return;
      }
      setProgress({ current: i + 1, total: list.length });
    }

    setProgress(null);
    if (inputRef.current) inputRef.current.value = "";
    startTransition(() => {});
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              void handleFiles(e.target.files);
            }
          }}
        />
        <Button
          type="button"
          variant="secondary"
          onClick={() => inputRef.current?.click()}
          disabled={progress !== null || isPending}
        >
          {progress
            ? `Uploading ${progress.current}/${progress.total}…`
            : "Add photos"}
        </Button>
        <p className="text-xs text-muted">
          Photos are resized to 1600 px wide before upload.
        </p>
      </div>
      {error ? (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      ) : null}
    </div>
  );
}
