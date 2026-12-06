# DOOREED website

The public website (English and Mongolian) and the admin panel for DOOREED LLC, built with Next.js 16 and Payload CMS 3.

- Public site: English at the root (`/trademark-mongolia/`), Mongolian under `/mn/`.
- Admin panel: `/admin`. Pages are built from sections that can be added, reordered and edited in both languages, with live preview, drafts, version history and scheduled publishing.
- Appointments: visitors book consultations at `/book-consultation/`; hours, closed days and consultation types are managed in the admin under **Appointments**.
- SEO: canonical URLs, hreflang, XML sitemap, JSON-LD (LegalService, Person, Article, Breadcrumb, FAQ), per-page SEO fields, and 301 redirects for every old WordPress URL.

## Run locally

```bash
cp .env.example .env        # then set PAYLOAD_SECRET
pnpm install
pnpm dev                    # http://localhost:3000 and http://localhost:3000/admin
```

Local development uses a SQLite file (`dooreed.db`). Uploaded files go to `media/` unless S3 storage is configured.

## Import the old WordPress site

The export of dooreed.com (December 2026) is in `migration/`. Media files are not in the repository; point `MEDIA_DIR` at the downloaded folder:

```bash
MEDIA_DIR=/path/to/media_files pnpm import:wordpress
```

The import is repeatable: it clears and refills pages, articles, categories, media and redirects. It writes the owner's first password to `.owner-credentials` (git-ignored) and the full old-to-new address list to `migration/redirect-map.csv`.

## Deploy on Vercel

The app (website and admin at `/admin`) deploys as one Vercel project. Vercel's disk is not permanent, so the database is Postgres (Neon) and uploads go to Vercel Blob.

1. **Import the repository** in Vercel (framework: Next.js; build settings can stay default).
2. In the project's **Storage** tab, add **Neon Postgres** and **Blob**. They add `DATABASE_URL` / `POSTGRES_URL` and `BLOB_READ_WRITE_TOKEN` automatically.
3. Add these **environment variables**:

   | Variable | Value |
   | --- | --- |
   | `PAYLOAD_SECRET` | a long random string (e.g. `openssl rand -hex 32`) |
   | `NEXT_PUBLIC_SERVER_URL` | the site address, e.g. `https://dooreed.vercel.app` (later `https://dooreed.com`) |
   | `SITE_INDEXABLE` | leave unset for the preview (search engines stay out); `true` only on the live domain |
   | `SMTP_*`, `EMAIL_FROM` | optional, for booking and enquiry emails |

4. **Fill the database once** from a computer that has the downloaded media folder. Put the Neon and Blob values in `.env.vercel` (git-ignored):

   ```bash
   DATABASE_URL=postgres://…   # from Vercel > Storage > Neon > .env.local tab
   BLOB_READ_WRITE_TOKEN=vercel_blob_rw_…
   PAYLOAD_SECRET=…            # same value as on Vercel
   NEXT_PUBLIC_SERVER_URL=https://dooreed.vercel.app
   ```

   then run

   ```bash
   MEDIA_DIR=/path/to/media_files pnpm vercel:seed   # migrations + pages, articles, images, redirects
   ```

   The owner's first password is written to `.owner-credentials`.
5. **Redeploy** in Vercel so the pages are pre-rendered with the content.

Database migrations live in `src/migrations` and run automatically when the app starts in production. After changing a collection or field, create one with `pnpm payload migrate:create <name>` against a Postgres database and commit it.

## Production (other hosts)

Set these environment variables on the host:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (`postgres://…`) |
| `PAYLOAD_SECRET` | Long random string |
| `NEXT_PUBLIC_SERVER_URL` | `https://dooreed.com` |
| `SITE_INDEXABLE` | `true` on the live site only; anything else sends `Disallow: /` in robots.txt |
| `BLOB_READ_WRITE_TOKEN` or `S3_*` | Vercel Blob, or a Cloudflare R2 / S3 bucket, for uploads |
| `SMTP_*`, `EMAIL_FROM` | Outgoing email for booking confirmations and enquiry notifications |

Then `pnpm build && pnpm start`.

### Launch checklist

1. Import content into the production database and upload media to the bucket.
2. Point the domain at the new host; keep `https://dooreed.com` as `NEXT_PUBLIC_SERVER_URL`.
3. Set `SITE_INDEXABLE=true`, then submit `https://dooreed.com/sitemap.xml` in Google Search Console.
4. Spot-check `migration/redirect-map.csv` against the live site and watch Search Console coverage for two weeks.

## Tests

```bash
pnpm test     # appointment slot logic
pnpm build    # type-checks and pre-renders every page
```
