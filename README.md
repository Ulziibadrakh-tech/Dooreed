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

## Production

Set these environment variables on the host:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (`postgres://…`) |
| `PAYLOAD_SECRET` | Long random string |
| `NEXT_PUBLIC_SERVER_URL` | `https://dooreed.com` |
| `SITE_INDEXABLE` | `true` on the live site only; anything else sends `Disallow: /` in robots.txt |
| `S3_*` | Cloudflare R2 or S3 bucket for uploads |
| `SMTP_*`, `EMAIL_FROM` | Outgoing email for booking confirmations and enquiry notifications |

Then `pnpm build && pnpm start`. With PostgreSQL, create migrations with `pnpm payload migrate:create` and run `pnpm payload migrate` on deploy.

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
