const BUCKET = "photos";

function baseUrl() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return null;
  return `${url}/storage/v1/object/public/${BUCKET}`;
}

export function getPublicPhotoUrl(path: string | null | undefined) {
  if (!path) return null;
  const base = baseUrl();
  if (!base) return null;
  return `${base}/${path.replace(/^\/+/, "")}`;
}
