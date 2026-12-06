import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { migrations } from './migrations'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Categories } from './collections/Categories'
import { Enquiries } from './collections/Enquiries'
import { Bookings } from './collections/Bookings'
import { ConsultationTypes } from './collections/ConsultationTypes'
import { Settings } from './globals/Settings'
import { Navigation } from './globals/Navigation'
import { Availability } from './globals/Availability'
import { bookingEndpoints } from './endpoints/booking'
import { enquiryEndpoint } from './endpoints/enquiry'
import { revalidateAll } from './hooks/revalidate'
import { SITE_URL } from './lib/site'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Vercel + Neon provide DATABASE_URL (or POSTGRES_URL); locally a SQLite file is used.
const dbUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || 'file:./dooreed.db'
const db = dbUrl.startsWith('postgres')
  ? postgresAdapter({
      pool: { connectionString: dbUrl },
      // Schema is managed by migrations in src/migrations; they run on start-up in production.
      push: false,
      prodMigrations: migrations,
    })
  : // Local SQLite preview: schema changes are applied by scripts/fix-sqlite-schema.mjs
    sqliteAdapter({ client: { url: dbUrl }, push: process.env.SQLITE_PUSH === 'true' })

const useS3 = Boolean(process.env.S3_BUCKET)
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  admin: {
    user: Users.slug,
    avatar: 'default',
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' · DOOREED Admin',
      icons: [{ rel: 'icon', type: 'image/png', url: '/icon-192.png' }],
    },
    components: {
      graphics: {
        Logo: '/admin/Logo#Logo',
        Icon: '/admin/Icon#Icon',
      },
      views: { dashboard: { Component: '/admin/Dashboard#Dashboard' } },
    },
    livePreview: {
      breakpoints: [
        { label: 'Phone', name: 'phone', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 820, height: 1180 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  localization: {
    locales: [
      { label: 'English', code: 'en' },
      { label: 'Монгол', code: 'mn' },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  i18n: {
    fallbackLanguage: 'en',
    translations: { en: { general: { locale: 'Language / Хэл' } } },
  },
  collections: [Bookings, Enquiries, Pages, Posts, Media, ConsultationTypes, Users, Categories],
  globals: [Navigation, Availability, Settings],
  endpoints: [...bookingEndpoints, enquiryEndpoint],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db,
  sharp,
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.EMAIL_FROM || 'ip@dooreed.com',
        defaultFromName: 'DOOREED',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        },
      })
    : undefined,
  plugins: [
    seoPlugin({
      collections: ['pages', 'posts'],
      uploadsCollection: 'media',
      tabbedUI: true,
      generateTitle: ({ doc }) => (doc?.title ? `${doc.title} | DOOREED` : 'DOOREED'),
      generateDescription: ({ doc }) => doc?.excerpt || '',
      generateURL: ({ doc, collectionSlug }) =>
        collectionSlug === 'posts'
          ? `${SITE_URL}/ip-news-insights/${doc?.slug ?? ''}/`
          : `${SITE_URL}/${doc?.slug === 'home' ? '' : `${doc?.slug ?? ''}/`}`,
    }),
    redirectsPlugin({
      collections: ['pages', 'posts'],
      redirectTypes: ['301', '302'],
      overrides: {
        admin: { group: 'Advanced / Нэмэлт', description: 'Old addresses that forward visitors and Google to the right page. You rarely need to change these.' },
        hooks: { afterChange: [revalidateAll] },
      },
    }),
    ...(useBlob
      ? [
          // Vercel Blob: uploaded images and PDFs (Vercel's own disk is not permanent).
          vercelBlobStorage({ collections: { media: true }, token: process.env.BLOB_READ_WRITE_TOKEN as string }),
        ]
      : []),
    ...(useS3 && !useBlob
      ? [
          s3Storage({
            collections: { media: true },
            bucket: process.env.S3_BUCKET as string,
            config: {
              endpoint: process.env.S3_ENDPOINT,
              region: process.env.S3_REGION || 'auto',
              credentials: {
                accessKeyId: process.env.S3_ACCESS_KEY_ID as string,
                secretAccessKey: process.env.S3_SECRET_ACCESS_KEY as string,
              },
              forcePathStyle: true,
            },
          }),
        ]
      : []),
  ],
})
