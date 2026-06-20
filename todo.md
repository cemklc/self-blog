# Travel Blog — Build Checklist

Tracks progress through the implementation plan at `~/.claude/plans/plan-a-blog-website-sunny-lemon.md`.

Status legend: `[ ]` pending · `[~]` in progress · `[x]` done

## Steps

- [x] **1. Scaffold Next.js 15 app** — `npx create-next-app` with TypeScript + Tailwind + App Router, init git. ✓
- [x] **2. Install extra dependencies** — `@supabase/ssr`, `@supabase/supabase-js`, `next-themes`, `framer-motion`, `lucide-react`, `yet-another-react-lightbox`, `react-markdown`, `remark-gfm`, `browser-image-compression`, `plaiceholder`, shadcn/ui setup. ✓
- [x] **3. Configure design tokens** — palette in `tailwind.config.ts`, Fraunces + Inter via `next/font/google`, dark mode class strategy, `globals.css`. ✓
- [x] **4. Supabase schema** — write `supabase/migrations/0001_init.sql` (tables + RLS), document storage bucket creation. ✓
- [x] **5. Supabase clients + auth guard** — `lib/supabase/server.ts`, `lib/supabase/client.ts`, `lib/auth.ts` (`requireAdmin`). ✓
- [x] **6. Public pages** — `/` (trip list), `/trips/[slug]` (hero + day sections). ✓
- [x] **7. Shared components** — `TripCard`, `DaySection`, `PhotoGallery`, `PlaceLink`, `MarkdownBody`. ✓
- [x] **8. Admin login + auth gate** — `/admin/login` (magic link), `app/admin/layout.tsx` guard. ✓
- [x] **9. Admin CRUD** — trip form, day editor, photo uploader (with client-side resize), places editor; server actions in `actions/`. ✓
- [x] **10. Polish** — `next/og` per-trip OG images, favicon monogram, 404 page, viewport meta, production build check. ✓
- [x] **11. README + deploy notes** — Supabase project setup, env vars, Vercel deploy steps. ✓

## Notes

After each step is completed, I will pause and ask whether to continue or stop.
