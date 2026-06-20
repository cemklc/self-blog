# Supabase setup

One-time setup, in this order. Should take ~5 minutes.

## 1. Create the project

1. Go to https://supabase.com → **New project**.
2. Name it (e.g. `travels`), choose the region nearest you, set a strong DB password (save it in your password manager — you won't need it day-to-day).
3. Wait ~2 minutes for it to provision.

## 2. Run the schema migration

1. Open the project → **SQL Editor** → **New query**.
2. Paste the full contents of [`migrations/0001_init.sql`](./migrations/0001_init.sql).
3. Run. You should see "Success" with no errors.

## 3. Create the storage bucket

1. **Storage** → **New bucket**.
2. Name: `photos`. Toggle **Public bucket** ON.
3. Save. (The storage RLS policies were already created by the SQL above.)

## 4. Lock down sign-ups (important — this is a single-admin blog)

1. **Authentication** → **Providers** → **Email**.
2. Make sure **Enable Email provider** is ON.
3. **Authentication** → **Sign In / Providers** → scroll to "Allow new users to sign up" → turn **OFF**. This is critical: with public sign-ups disabled, no one but you can ever obtain an authenticated session, which is what the RLS write policies rely on.

## 5. Create your admin user

1. **Authentication** → **Users** → **Add user** → **Send invitation**.
2. Enter your email (`cemkilic6@gmail.com`). You'll receive a magic-link email; clicking it confirms the account.

## 6. Grab the env values for the Next.js app

In **Project Settings** → **API**, copy:

- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` *(server-only; never expose to the client)*

Add them to `.env.local` at the project root:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

And add the same three to Vercel project → Settings → Environment Variables when you deploy.

## Schema summary

```
trips  ──< days  ──< photos
                 └─< places
```

- `trips.slug` is the public URL slug, e.g. `/trips/japan-2026-spring`.
- `days` are unique per `(trip_id, date)`.
- `photos.storage_path` is the object path inside the `photos` storage bucket.
- `places.kind` is one of: `restaurant`, `beach`, `cafe`, `bar`, `hotel`, `sight`, `other`.
- All four tables have public SELECT and authenticated-only writes via RLS.
