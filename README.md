# Travels

A personal travel journal. Each trip has a date range and a series of daily entries with photographs, story text (markdown), and tagged places (restaurants, cafés, beaches…) that link out to Google Maps. Everything is editable from a built-in admin panel that works well on mobile.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Supabase (Postgres + Auth + Storage) · Vercel.

---

## Local development

```bash
# 1. install deps
npm install

# 2. set up env
cp .env.example .env.local
# fill in your Supabase project URL + anon key + service role key
# (see ./supabase/README.md for where to find these)

# 3. run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The home page shows an "empty state" until your first trip is created. Sign in at [/admin/login](http://localhost:3000/admin/login) to add one.

> The app degrades gracefully when env vars are missing — pages render their empty states instead of crashing — so you can do UI work without Supabase running.

## Supabase setup

One-time setup is documented in [supabase/README.md](./supabase/README.md). The short version:

1. Create a project at [supabase.com](https://supabase.com).
2. Run [`supabase/migrations/0001_init.sql`](./supabase/migrations/0001_init.sql) in the SQL editor (creates tables, RLS policies, and storage bucket policies).
3. Create a public **storage bucket named `photos`**.
4. Turn **off** public sign-ups in Authentication → Sign In / Providers. (This is the only access control — RLS treats any authenticated user as admin, so as long as only your account exists, only you can write.)
5. Invite yourself as a user (Authentication → Users → Add user → Send invitation).
6. Copy the project URL, `anon` key, and `service_role` key into `.env.local`.

## Environment variables

| Variable                          | Used by                                          | Notes                                                     |
| --------------------------------- | ------------------------------------------------ | --------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`        | server + browser clients, public photo URLs      | From Supabase → Project Settings → API.                   |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`   | server + browser clients                         | Safe to expose.                                           |
| `SUPABASE_SERVICE_ROLE_KEY`       | server only — deleting storage objects on photo deletes | **Never** expose to the client. Set in Vercel as a server-only env var. |
| `NEXT_PUBLIC_SITE_URL`            | OG image URLs, magic-link redirect               | e.g. `https://travels.vercel.app`. Falls back to `localhost:3000` in dev. |

Add the same four to Vercel → Project → Settings → Environment Variables before your first deploy.

## Project structure

```
src/
  app/
    page.tsx                       # public trip list
    trips/[slug]/page.tsx          # public trip detail (hero + day timeline)
    admin/
      login/                       # magic-link sign-in
      (protected)/                 # everything in here is auth-gated
        page.tsx                   # admin dashboard (trip list)
        trips/new/page.tsx         # create a trip
        trips/[slug]/edit/page.tsx # edit trip + day list
        trips/[slug]/days/[date]/edit/page.tsx # day editor
    admin/actions/                 # server actions (trips, days, photos, places)
    auth/callback/route.ts         # magic-link → session exchange
    opengraph-image.tsx            # default OG card
    trips/[slug]/opengraph-image.tsx # per-trip OG card (uses cover photo)
    icon.tsx                       # dynamic favicon
    not-found.tsx
  components/
    site-header.tsx, site-footer.tsx, theme-toggle.tsx
    trip-card.tsx, day-section.tsx, photo-gallery.tsx
    place-link.tsx, markdown-body.tsx, reveal.tsx
    admin/*.tsx                    # admin-only client components
  lib/
    supabase/{server,client,admin}.ts
    auth.ts, queries.ts, storage.ts, dates.ts, slug.ts, utils.ts
    database.types.ts              # hand-written schema types
  proxy.ts                         # session-cookie refresh (Next 16 replacement for middleware.ts)
supabase/
  README.md                        # one-time project setup
  migrations/0001_init.sql         # schema + RLS + storage policies
```

## Data model

```
trips  ──< days  ──< photos
                 └─< places
```

- `trips`: `slug` (URL), `title`, `start_date`, `end_date`, `summary`, `cover_path`.
- `days`: unique per `(trip_id, date)`, has `title` and markdown `body`.
- `photos`: belong to a day, stored at `<trip_slug>/<date>/<random>.jpg` in the `photos` bucket.
- `places`: belong to a day, with a `kind` (`restaurant`/`beach`/`cafe`/`bar`/`hotel`/`sight`/`other`) and a `maps_url`.

All four tables: public `SELECT`, authenticated-only writes via RLS.

## Editing flow

1. Visit `/admin/login` on phone or desktop, enter your email, tap the magic link.
2. From the dashboard, **New trip** → title, slug, date range, summary.
3. Once created, you're on the trip edit page. **Add a day** picks the next missing date in the range.
4. Inside a day: write the story in markdown, **Add photos** (multi-select, auto-resized to 1600px before upload), and add **Places** with their Google Maps share URL. Any photo can be set as the trip cover from its hover menu.

## Deploy to Vercel

1. Push the repo to GitHub.
2. [vercel.com/new](https://vercel.com/new) → import the repo. Framework auto-detects as Next.js, no build config needed.
3. Add the four env vars from the table above. `SUPABASE_SERVICE_ROLE_KEY` must be marked as **encrypted / server-only**.
4. Deploy. You'll get a `https://<name>.vercel.app` subdomain.
5. **Important:** in Supabase → Authentication → URL Configuration, add `https://<name>.vercel.app/auth/callback` to the **Redirect URLs** list. Without this, the magic-link will redirect somewhere broken.
6. Set `NEXT_PUBLIC_SITE_URL` to your Vercel URL and redeploy so OG image URLs and the magic-link `emailRedirectTo` use the right origin.

Each subsequent push to `main` deploys automatically. Each PR gets a preview URL.

## Free-tier limits (June 2026)

| Service           | Free-tier limit                | What fills it                         |
| ----------------- | ------------------------------ | ------------------------------------- |
| Vercel Hobby      | 100 GB bandwidth / month       | Public page views.                    |
| Supabase Postgres | 500 MB                         | Way more than the schema will ever use. |
| Supabase Auth     | 50k MAUs                       | You.                                  |
| Supabase Storage  | 1 GB + 5 GB egress / month     | Photos. Roughly ~1500 web-optimized photos (~600 KB each). |

If storage runs out, the cheapest fix is to swap the storage layer for Cloudinary's free 25 GB tier — only [`src/lib/storage.ts`](./src/lib/storage.ts) and the upload call in [`photo-uploader.tsx`](./src/components/admin/photo-uploader.tsx) would change.

## Scripts

| Command         | What it does                  |
| --------------- | ----------------------------- |
| `npm run dev`   | Dev server (Turbopack).       |
| `npm run build` | Production build + typecheck. |
| `npm start`     | Run the production build.     |
| `npm run lint`  | ESLint.                       |
