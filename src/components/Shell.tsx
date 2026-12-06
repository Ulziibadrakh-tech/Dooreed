import React from 'react'
import type { Locale } from '@/lib/site'
import { Header } from './Header'
import { Footer } from './Footer'

export function Shell({ locale, altHref, children }: { locale: Locale; altHref: string; children: React.ReactNode }) {
  return (
    <>
      <Header locale={locale} altHref={altHref} />
      <main id="main">{children}</main>
      <Footer locale={locale} />
    </>
  )
}
