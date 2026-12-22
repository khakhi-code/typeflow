# TYPEFLOW

A premium typing practice platform built with React, Vite, Tailwind CSS, Framer Motion, Recharts and Supabase.

## Features

- Distraction-free typing test (time, unlimited, words, quotes, paragraphs, numbers, punctuation, custom text)
- Static SEO blog at `/blog` with Markdown posts, generated `sitemap.xml` and `robots.txt`
- Live WPM, raw WPM, accuracy, consistency and WPM-over-time results
- Structured touch-typing lessons with visual keyboard and finger guide
- Numbers, practice drills, custom text, statistics, achievements and settings
- Supabase authentication (sign up, email verification, sign in, password reset, logout)
- Supabase PostgreSQL persistence with Row Level Security
- Premium dark/light UI, responsive layouts and SEO metadata

## 1. Install

```bash
npm install
```

## 2. Configure Supabase

1. Create a project at https://supabase.com.
2. Copy `.env.example` to `.env` and fill in **Project URL** and **anon public key** from Settings → API.
   - Only the public anon key is used in the frontend. Never put a service-role key in `.env` or client code.
3. In Supabase SQL Editor, run [`supabase/migrations/001_initial.sql`](supabase/migrations/001_initial.sql). This creates the tables, the profile trigger and RLS policies.
4. In Authentication → URL Configuration, add these redirect URLs:
   - `http://localhost:5173/auth/callback`
   - `http://localhost:5173/reset-password`
   - your production equivalents.
5. Keep **Confirm email** enabled in Authentication → Providers → Email so new users verify their address before signing in.
6. Restart the dev server after editing `.env`.

## 3. Run

```bash
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview
```

All app routes except `/signin`, `/signup`, `/forgot-password`, `/reset-password` and `/auth/callback` are protected. Unauthenticated visitors are redirected to Sign In.

## 4. Data model

Tables (all private to the authenticated user via RLS `auth.uid() = user_id`):

| Table | Purpose |
| --- | --- |
| `profiles` | Full name, email, avatar, preferences |
| `user_settings` | Typing preferences JSON |
| `user_statistics` | Derived statistics JSON |
| `typing_sessions` | One row per finished test, JSON payload |
| `lesson_progress` | Stars, WPM and accuracy per lesson |
| `achievements` | Unlocked achievement ids |
| `custom_texts` | Saved custom texts |

Sync is local-first: the typing engine never waits on the network. Changes are debounced and pushed to Supabase; on sign-in the cloud copy hydrates the local store, so progress follows the user across devices.

## 5. Blog

- Posts live in `content/blog/*.md` and are rendered to static HTML at `/blog` and `/blog/<slug>` during `npm run build` (and served by `npm run dev`).
- Blog pages include a dark/light toggle that stays in sync with the app theme through the shared `typeflow-store` preference.
- Follow `BLOG_RULES.md` and track topics in `keywords.md`.
- The public site URL, author name, and hire/contact link live in `src/config/site.js`.
- `sitemap.xml` and `robots.txt` are generated at build time; do not edit them in `public/`.

## Notes

- Passwords are handled entirely by Supabase Auth — never stored locally.
- "Remember me" off drops the Supabase session on the next full page load.
- SEO assets live in `index.html` (root), the generated blog pages, and the generated `sitemap.xml` / `robots.txt`.
