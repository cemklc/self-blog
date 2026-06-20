# Travel Blog — Implementation Plan

## Context

You want a personal travel blog where each trip is a separate entity with a date range, daily entries (photos + text), and tagged places (restaurants, beaches, cafés) linked to Google Maps. You need to create and edit content from your phone via a built-in admin panel, and host it for free on a subdomain. You're comfortable writing code, so a custom stack (rather than a CMS) gives the cleanest control and the best mobile editing UX you described.

## Recommended Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | Server components for fast public pages, server actions for the admin forms, built-in `<Image>` optimization for your moderate photo volume. |
| Styling | **Tailwind CSS** | Mobile-first responsive classes; no design system to maintain. |
| Database | **Supabase Postgres** | Free tier (500 MB), relational fits trips → days → photos/places cleanly. |
| Auth | **Supabase Auth** (email magic link) | Single-admin (you). Free, no password to manage. |
| Image storage | **Supabase Storage** | Free 1 GB, signed-URL access, same project as DB. Comfortably fits 20–80 web-optimized photos per trip for many trips. |
| Hosting | **Vercel** (free Hobby tier) | Zero-config Next.js deploy, free `*.vercel.app` subdomain, automatic HTTPS, preview deploys on push. |
| Maps | **Plain Google Maps share links** | No API key needed. Show as styled link or optional embed. |

All four free tiers (Vercel, Supabase DB, Supabase Auth, Supabase Storage) sit well within limits for personal use.

## Data Model

```
trips
  id            uuid pk
  slug          text unique         -- e.g. "japan-2026-spring"
  title         text
  start_date    date
  end_date      date
  summary       text
  cover_path    text                -- supabase storage path
  created_at    timestamptz

days
  id            uuid pk
  trip_id       uuid fk -> trips
  date          date
  title         text                -- "Day 3 — Kyoto temples"
  body          text                -- markdown
  unique (trip_id, date)

photos
  id            uuid pk
  day_id        uuid fk -> days
  storage_path  text
  caption       text
  order_index   int

places
  id            uuid pk
  day_id        uuid fk -> days
  name          text
  kind          text                -- 'restaurant' | 'beach' | 'cafe' | 'other'
  maps_url      text
  notes         text
```

Row-Level Security: public `SELECT` on all four tables; `INSERT/UPDATE/DELETE` restricted to your authenticated user id.

## Visual Design — Modern & Elegant

Aim: editorial travel-magazine feel (think *Cereal*, *Kinfolk*, *Cn Traveler* online). Photo-led, generous whitespace, restrained typography, no chrome.

**Palette** — warm, neutral, photo-friendly so images stay the star:
- Background: `#FAF8F4` (warm off-white) / `#0F0E0C` for dark mode
- Foreground text: `#1A1714` / `#EDE8DF`
- Muted text: `#6B6259`
- Accent (links, day numerals, place icons): `#B5663A` (warm terracotta) — single accent only

**Typography** — two-font pairing via `next/font/google`:
- Display / trip titles: **Fraunces** (variable serif, slight optical size) — large, tight leading, italic for trip subtitles
- Body & UI: **Inter** (variable sans) — generous line-height (`leading-relaxed`), `text-[17px]` body on mobile, `text-lg` on desktop
- All-caps eyebrow labels (dates, place kinds) in Inter with `tracking-[0.18em] text-xs uppercase`

**Layout principles**:
- Mobile-first, single column on phones; max content width `max-w-[68ch]` for prose, `max-w-6xl` for photo grids
- Whitespace over dividers — use space (`py-24` between days) rather than rules
- Hero pattern: full-bleed cover photo + overlaid title in serif, soft bottom gradient for legibility
- Day sections: a sticky-ish date eyebrow ("DAY 03 · 14 MAR"), then serif day title, then body, then photo gallery, then "Places" footer
- Photo gallery: CSS grid that auto-arranges by aspect ratio (1 / 2 / 3 columns); tap opens lightbox (`yet-another-react-lightbox`)
- Place links: small inline pill with a kind icon (`lucide-react`: `Utensils`, `Waves`, `Coffee`, `MapPin`) + name, opens Google Maps in new tab

**Motion** — subtle, never bouncy:
- `framer-motion` fade + 8px rise on day sections as they scroll into view (`whileInView`, `once: true`)
- Image blur-up via Next.js `placeholder="blur"` with generated blurDataURL stored in the `photos` row

**Dark mode**: `next-themes`, system-preference default, toggle in footer.

**Admin UI**: same palette, but functional — `shadcn/ui` components (Button, Input, Textarea, Dialog) so forms look clean without bespoke styling.

**Favicon & OG**: simple monogram on the terracotta accent; auto-generated OG images per trip using `next/og` with the cover photo + serif title.

Extra packages this adds: `next-themes`, `framer-motion`, `lucide-react`, `yet-another-react-lightbox`, `shadcn/ui` (admin only), `plaiceholder` (blur placeholders).

## Pages

**Public** (mobile-first responsive):
- `/` — grid of trip cards (cover photo, title, date range)
- `/trips/[slug]` — trip header, then days as a vertical scroll of sections; each day shows title, text, a photo gallery, and a "Places" list with Google Maps links
- `/trips/[slug]/days/[date]` — optional permalink for a single day

**Admin** (behind Supabase Auth, single user):
- `/admin/login` — magic-link sign-in
- `/admin` — list of trips with "New trip" button
- `/admin/trips/new` and `/admin/trips/[slug]/edit` — trip form
- `/admin/trips/[slug]/days/[date]/edit` — day editor: markdown textarea, drag-to-reorder photo uploader, places list with name/kind/maps URL inputs

All admin mutations use **Next.js server actions** so there's no separate API to wire up.

## Critical Files to Create

```
self-blog/
  package.json
  next.config.ts
  tsconfig.json
  tailwind.config.ts
  .env.local                         # NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
  src/
    app/
      layout.tsx                     # global shell, font, viewport meta
      page.tsx                       # trip list
      trips/[slug]/page.tsx          # trip detail with days
      admin/
        layout.tsx                   # auth gate
        login/page.tsx
        page.tsx
        trips/new/page.tsx
        trips/[slug]/edit/page.tsx
        trips/[slug]/days/[date]/edit/page.tsx
    lib/
      supabase/server.ts             # server client w/ cookies()
      supabase/client.ts             # browser client
      auth.ts                        # requireAdmin() helper
      images.ts                      # client-side resize before upload
    components/
      TripCard.tsx
      DaySection.tsx
      PhotoGallery.tsx
      PlaceLink.tsx                  # icon + name + maps link
      MarkdownBody.tsx
    actions/
      trips.ts                       # createTrip, updateTrip, deleteTrip
      days.ts                        # upsertDay
      photos.ts                      # uploadPhoto, reorderPhotos, deletePhoto
      places.ts                      # addPlace, updatePlace, deletePlace
  supabase/
    migrations/0001_init.sql         # tables + RLS policies
    seed.sql                         # optional sample trip
```

## Build Order

1. **Scaffold** — `npx create-next-app@latest self-blog --typescript --tailwind --app`, init git.
2. **Supabase project** — create at supabase.com, run `0001_init.sql` for schema + RLS, create `photos` storage bucket (public read).
3. **Public read path** — list trips on `/`, render a trip on `/trips/[slug]` with hardcoded seed data; verify responsive layout on phone via Vercel preview.
4. **Auth** — magic-link login at `/admin/login`, `requireAdmin()` guard in `app/admin/layout.tsx`.
5. **Admin CRUD** — trip form, then day editor with markdown + photo uploader (resize to ~1600px wide in the browser before upload to stay inside the 1 GB free tier), then places editor.
6. **Polish** — `next/image` for all photos, OpenGraph tags, sensible 404, favicon, viewport meta for mobile.
7. **Deploy** — push to GitHub → import in Vercel → add Supabase env vars → ship.

## Key Reusable Pieces

- `@supabase/ssr` (official package) for cookie-based auth in Next.js App Router — handles server/client clients without custom plumbing.
- `next/image` with `loader` pointed at Supabase Storage for automatic responsive `srcset`.
- `react-markdown` + `remark-gfm` for the day body.
- `browser-image-compression` for the client-side resize before upload.

## Verification

End-to-end check after deploy:
1. Visit `https://<your-project>.vercel.app` on phone → trip list renders, tap a trip → days scroll smoothly, tap a Google Maps link → opens Google Maps app.
2. Sign in at `/admin/login`, receive magic link, create a new trip, add a day with two photos and one restaurant place.
3. Open the public URL in an incognito tab → the new trip and day appear, photos load via optimized URLs, place link works.
4. From phone, edit the day's body text and reorder photos → changes reflect on public page on refresh.
5. Confirm Supabase dashboard shows the rows and that the `photos` storage bucket holds the uploads.

## Cost

$0/month at expected scale. If photo storage ever exceeds 1 GB, options are (a) Supabase Pro at $25/mo for 100 GB, or (b) move images to Cloudinary's free 25 GB tier and keep Supabase for DB only — code change is isolated to `lib/supabase/storage.ts`.

## Out of Scope (do not build now)

- Comments, likes, RSS — add only if you actually want them later.
- Multi-user/contributor support — single admin keeps auth trivial.
- Static export — defeats server actions; revisit only if Vercel limits ever become a problem.
