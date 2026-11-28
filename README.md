# Femi — portfolio

Personal portfolio and its CMS in one Next.js app. Every word, image and project on the site is edited in Payload at `/admin`; the public pages are prerendered and only re-render when something is published.

- **Next.js 16** (App Router, Cache Components, Turbopack) · **React 19** · **Tailwind CSS v4**
- **Payload CMS 3** running inside the same app, on **PostgreSQL**
- Fonts: Inter Tight, Instrument Serif, JetBrains Mono (via `next/font`)

## Getting started

Requires Node 20+ and pnpm.

```bash
pnpm install
cp .env.example .env        # then fill in PAYLOAD_SECRET and the SEED_ADMIN_* values
pnpm db                     # terminal 1: local Postgres on port 5433 (data in .postgres/)
pnpm seed                   # once: admin user, images, projects and page copy
pnpm dev                    # terminal 2: http://localhost:3000, CMS at /admin
```

The seed is safe to re-run: it updates existing records by slug rather than duplicating them. Note that it **overwrites** page copy and project content with the seeded versions, so don't run it against a site you've edited in the CMS.

| Script | What it does |
| --- | --- |
| `pnpm db` | Embedded PostgreSQL for local development |
| `pnpm dev` / `build` / `start` | Next.js |
| `pnpm seed` | Load the initial content (`src/seed`) |
| `pnpm migrate` | Apply database migrations (production) |
| `pnpm media:sync` | Copy images uploaded to `./media` up to Cloudinary (once, after adding the keys) |
| `pnpm lint` / `typecheck` | Checks |
| `pnpm generate:types` | Regenerate `src/payload-types.ts` after changing the schema |
| `pnpm generate:importmap` | Regenerate the admin import map after adding admin components |

## Editing content

Sign in at `/admin`. The dashboard shows new enquiries, what was edited recently, and quick links. The sidebar is grouped by job:

| Group | Contains |
| --- | --- |
| **Work** | **Projects** (cards, highlights and full case studies) and **Experience** (the About page timeline) |
| **Inbox** | **Enquiries** from the contact form: mark them *replied* or *archived*, keep private notes |
| **Library** | **Media**: every image. Alt text is required; set a focal point so crops keep the important part |
| **Pages** | Copy for **Home**, **About** and **Contact** |
| **Settings** | **Site settings** (name, email, availability, socials, footer, SEO) and **Users** |

### Projects

Each project has four tabs:

- **Card**: what the Work page and home page show: title, year, type (*startup*, *independent* or *agency*, with the agency name), categories (these drive the Work filters), summary, cover, screens and card colour.
- **Highlights**: facts, the three highlight panels used when the project is featured on the home page, stats and a pull quote.
- **Case study**: tick *This project has a case study page* to give the project its own page at `/work/<slug>`. Set the hero text, theme colours, and build the story from blocks: Text, Quote, Cards, List, Gallery, Swatches, Architecture, Stats and Status.
- **SEO**: title and description overrides.

Projects autosave as drafts. Nothing goes live until you press **Publish**. **Preview** opens the project’s page on the site, which shows the last published version, so publish to see changes there. *Order* sets the position on the Work page, and a *Featured* startup project becomes the large lead card at the top of it. The home page shows the three projects picked in **Pages → Home → Featured**, then the rest of that page’s *More work* list.

### How updates go live

Pages are cached indefinitely. Publishing a project or saving a page or setting tags the matching cache entries as stale (`src/payload/hooks/revalidate.ts`), and the next visitor gets the fresh page. There is no rebuild and no deploy.

## Images (Cloudinary)

With `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` set, every upload in **Library** goes to [Cloudinary](https://cloudinary.com) as `<CLOUDINARY_FOLDER>/media/<name>_<ext>` (folder `portfolio` by default) and is served from its CDN. Deleting an image in the CMS deletes it there too. `next/image` asks Cloudinary for a resized AVIF/WebP for each screen width (`src/lib/image-loader.ts`), so the site's server does no image processing.

Without the keys, uploads are saved to `./media` (git-ignored) and Next resizes them itself. That suits local work, but not serverless hosts, which don't keep files. If a database already has local uploads, add the keys and run `pnpm media:sync` once to copy them up. The adapter is `src/payload/storage/cloudinary.ts`.

## Project structure

```
src/
  app/
    (frontend)/            the public site: home, work, work/[slug], about, contact
    (payload)/             Payload admin + REST API (mostly generated) and custom.scss (admin theme)
  components/              site UI: ui.tsx (primitives), site.tsx (header/footer), case-sections.tsx (block renderers), client.tsx (client islands)
  lib/cms.ts               cached data readers ("use cache" + cacheTag) used by every page
  payload/
    collections/  globals/  blocks/  fields/   the content model
    admin/                 dashboard and brand components for the admin
    hooks/revalidate.ts    publish → cache invalidation
    storage/cloudinary.ts  Cloudinary storage for uploads
  payload.config.ts
  migrations/              database migrations for production
  seed/                    initial content and its images
  scripts/sync-media.ts    pnpm media:sync
scripts/dev-db.mjs         local Postgres
```

## Changing the schema

1. Edit the collection, global or block under `src/payload/`.
2. On the local database (`pnpm db`), Payload pushes the change automatically. On a hosted database such as Neon, push is off: create a migration (step 4) and run `pnpm migrate` before the app can use the change.
3. Run `pnpm generate:types`. If you touched admin components, also run `pnpm generate:importmap`.
4. Before deploying, create a migration: `pnpm payload migrate:create <name>`. Commit it.

## Deploying

The app runs anywhere Next.js does. For Vercel:

1. **Database**: create a hosted Postgres (Neon, Supabase…) and set `DATABASE_URL` with `?sslmode=require`. Schema push is turned off for non-local databases, so the schema comes from migrations. Set the build command to `pnpm migrate && pnpm build`.
2. **Environment**: `PAYLOAD_SECRET` (new random value), `NEXT_PUBLIC_SERVER_URL` (the production URL), and the four `CLOUDINARY_*` values. They must be set for the build as well, because the image loader is chosen at build time. The `SEED_ADMIN_*` values are only needed to seed.
3. **First content**: run `pnpm seed` once against the production database, with that `DATABASE_URL` and the Cloudinary keys in your `.env`, so the seeded images go straight to Cloudinary. Then change the admin password.
4. **Email (optional)**: enquiries are stored in the CMS. To also be emailed when one arrives, add a Payload email adapter (e.g. Resend) and send from the `afterChange` hook on Enquiries.
