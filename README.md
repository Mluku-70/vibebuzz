# Vibe Buzz

An entertainment news and culture website named **Vibe Buzz**, with the tagline **“Feel the vibe know the buzz.”**

Built as a **Next.js (App Router)** application with React 19. The original static version is kept in `legacy-static/` for reference.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Production build:

```bash
npm run build
npm start
```

## Pages and routes

| Route | What it does |
| --- | --- |
| `/` | Homepage with hero, ticker, trending rail, filterable story grid, most-viewed media, Watch & See and newsletter |
| `/stories` | Full story archive with live search and category filters |
| `/story/[id]` | Full article page with share buttons, reading progress and related stories |
| `/media/[id]` | In-site video player or photo gallery with an in-page lightbox |
| `/login` | Demo account sign-in |
| `/admin` | Account dashboard, one-click admin upgrade and the article studio |

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Reader | `reader@vibebuzz.co.ke` | `VibeBuzz2026!` |
| Admin | `admin@vibebuzz.co.ke` | `AdminBuzz2026!` |

A wrong password returns a clear message and **there is no lockout or timeout** — correct it and try again immediately.

The reader account can press **Become an admin** on `/admin` to unlock the studio instantly. No approval or waiting.

## Publishing from your files

Once signed in as an admin, open `/admin`:

1. Add a headline, category and optional excerpt.
2. Choose a **cover image from your device** (PNG, JPG or WebP, up to 3 MB). If skipped, a matching category image is used.
3. Write the article, or **import a `.txt` / `.md` draft** from your device.
4. Press **Publish article**. It appears immediately on the homepage, the archive and its own story page.

Published stories are stored locally in `data/articles.json`. Cover images uploaded from a device are embedded with the story, so no separate upload service is needed. This demo store is meant for local use; for a production deployment, replace it with a database or object storage.

## Features

- Sticky navigation with mobile menu, search and dark/light theme
- Hero feature story, trending ticker and Vibe Meter
- Trending rail on the left and a Most viewed pictures & videos widget on the right
- Filterable and searchable story grid
- Watch & See media grid with in-site video playback and photo galleries
- In-page photo lightbox with thumbnails, arrow-key navigation and captions
- Full archive with category deep links such as `/stories?category=music`
- Most buzzed, playlist and social widgets
- Movies & TV and Celebrity & Culture spotlight sections
- Newsletter signup with validation
- Article and media pages with copy-link, X and WhatsApp sharing
- Floating accent-color picker with six palette suggestions, a custom color input, reset and saved preferences
- Login, reader-to-admin upgrade and file-based article publishing
- Responsive layout, keyboard focus styles and reduced-motion support

## Color palette

| Swatch | Hex | Use |
| --- | --- | --- |
| ![#111126](https://placehold.co/24x24/111126/111126.png) | `#111126` | Page background, dark surfaces |
| ![#FCFCFC](https://placehold.co/24x24/FCFCFC/FCFCFC.png) | `#FCFCFC` | Text, cards and contrast elements |
| ![#EC4899](https://placehold.co/24x24/EC4899/EC4899.png) | `#EC4899` | Primary pink accent |
| ![#A855F7](https://placehold.co/24x24/A855F7/A855F7.png) | `#A855F7` | Purple accent and gradients |
| ![#22D3EE](https://placehold.co/24x24/22D3EE/22D3EE.png) | `#22D3EE` | Cyan accent and highlights |
| ![#FACC15](https://placehold.co/24x24/FACC15/FACC15.png) | `#FACC15` | Yellow accent and labels |

Light mode keeps the same hues with deeper shades for readable contrast on white.

## Project structure

| Path | Purpose |
| --- | --- |
| `app/` | App Router pages, layouts and API routes |
| `app/api/auth/` | Login, logout, session and admin-upgrade endpoints |
| `app/api/articles/` | Article listing and publishing endpoint |
| `components/` | React UI: header, footer, homepage, archive, story, media, auth and admin |
| `lib/stories.js` | Built-in story data and shared story helpers |
| `lib/media.js` | Video and photo gallery data |
| `lib/articles.js` | Published-article store and slug/read-time helpers |
| `lib/auth.js` | Demo users, signed session cookie helpers |
| `data/articles.json` | Stories published through the admin studio |
| `styles.css` | Responsive visual design and themes (global CSS) |
| `public/favicon.svg` | Site icon |
| `legacy-static/` | Original static site, kept for reference |

## Storage keys

- `vibebuzz-theme` — saved light/dark preference
- `vibebuzz-accent` — saved accent color
- `vibebuzz-session` — signed, HTTP-only login session cookie

## Notes

- `npm audit` reports upstream advisories in the `postcss` copy and optional `sharp` package bundled with Next.js 15. This app does not accept untrusted CSS or use Next.js image optimization, so those paths are not exercised. Clearing them requires a separate Next.js 16 major upgrade.
- The demo auth secret defaults to a local value. Set `AUTH_SECRET` in the environment before deploying publicly.
- Session cookies are marked `secure: false` so login works over local HTTP; enable secure cookies behind HTTPS in production.
- Article uploads and sessions are demo-grade and intended for local review, not public multi-user hosting.
