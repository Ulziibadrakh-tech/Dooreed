import React from 'react'
import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import '../styles.css'
import { isLocale, LOCALES, SITE_URL } from '@/lib/site'
import { getSettings } from '@/lib/data'
import { t } from '@/lib/i18n'

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  const locale = isLocale(lang) ? lang : 'en'
  const s = await getSettings(locale)
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: 'DOOREED · Intellectual Property Services in Mongolia', template: '%s | DOOREED' },
    description: s?.defaultDescription || undefined,
    icons: { icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/icon-192.png', type: 'image/png', sizes: '192x192' }], apple: '/apple-touch-icon.png' },
    verification: s?.googleVerification ? { google: s.googleVerification } : undefined,
    formatDetection: { telephone: false },
  }
}

export const viewport: Viewport = { themeColor: '#f7f6f2', width: 'device-width', initialScale: 1 }

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  return (
    <html lang={lang}>
      <head>
        <link rel="preload" href="/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <a href="#main" className="skip">{t(lang).skip}</a>
        {children}
      </body>
    </html>
  )
}
