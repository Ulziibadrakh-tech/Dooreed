import React from 'react'
import Link from 'next/link'
import type { Locale } from '@/lib/site'
import { t } from '@/lib/i18n'
import { getNavigation, getSettings } from '@/lib/data'
import { localizeHref } from './href'
import { MobileNav } from './MobileNav'

export async function Header({ locale, altHref }: { locale: Locale; altHref: string }) {
  const [nav, settings] = await Promise.all([getNavigation(locale), getSettings(locale)])
  const d = t(locale)
  return (
    <>
      {settings?.noticeEnabled && settings.noticeText ? (
        <div className="notice" role="note">
          {settings.noticeHref ? <a href={localizeHref(settings.noticeHref, locale)}>{settings.noticeText}</a> : settings.noticeText}
        </div>
      ) : null}
      <header className="header">
        <div className="wrap header__inner">
          <Link href={locale === 'mn' ? '/mn/' : '/'} className="brand">
            <img src="/logo-wordmark.png" alt="DOOREED" width={132} height={26} className="brand__logo" />
            <small>{locale === 'mn' ? 'Оюуны өмчийн зөвлөх' : 'Intellectual Property'}</small>
          </Link>
          <MobileNav label={d.menu} closeLabel={d.close}>
            {(nav?.header || []).map((item) => (
              <Link key={item.id || item.href} href={localizeHref(item.href, locale)}>
                {item.label}
              </Link>
            ))}
            <a className="lang" href={altHref} hrefLang={locale === 'mn' ? 'en' : 'mn'} lang={locale === 'mn' ? 'en' : 'mn'}>
              {d.switchTo}
            </a>
            <Link className="btn" href={localizeHref(nav?.headerCta?.href || '/book-consultation/', locale)}>
              {nav?.headerCta?.label || d.consult}
            </Link>
          </MobileNav>
        </div>
      </header>
    </>
  )
}
