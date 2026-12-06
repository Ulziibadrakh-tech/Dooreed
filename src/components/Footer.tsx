import React from 'react'
import Link from 'next/link'
import type { Locale } from '@/lib/site'
import { getNavigation, getSettings } from '@/lib/data'
import { localizeHref } from './href'

export async function Footer({ locale }: { locale: Locale }) {
  const [nav, s] = await Promise.all([getNavigation(locale), getSettings(locale)])
  const year = new Date().getFullYear()
  return (
    <footer className="footer">
      <div className="mondrian-bar" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
      <div className="wrap grid">
        <div className="footer__brand">
          <img src="/logo-wordmark-light.png" alt="DOOREED" width={152} height={30} className="brand__logo" loading="lazy" />
          <p style={{ marginTop: '1em', maxWidth: '36ch' }}>{nav?.footerNote}</p>
          <p>
            {s?.email ? <a href={`mailto:${s.email}`}>{s.email}</a> : null}
            {s?.phone ? (
              <>
                <br />
                <a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a>
              </>
            ) : null}
          </p>
          {s?.address ? <address style={{ fontStyle: 'normal', whiteSpace: 'pre-line' }}>{s.address}</address> : null}
          {s?.officeHours ? <p>{s.officeHours}</p> : null}
        </div>
        <div className="footer__cols">
          {(nav?.footerColumns || []).map((col) => (
            <div key={col.id}>
              <h2>{col.title}</h2>
              <ul>
                {(col.links || []).map((l) => (
                  <li key={l.id}>
                    <Link href={localizeHref(l.href, locale)}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer__base">
          <span>© {year} {s?.firmName || 'DOOREED LLC'}</span>
          <span style={{ display: 'flex', gap: '1.2em' }}>
            {s?.facebook ? <a href={s.facebook} rel="noopener me" target="_blank">Facebook</a> : null}
            {s?.linkedin ? <a href={s.linkedin} rel="noopener me" target="_blank">LinkedIn</a> : null}
            {s?.medium ? <a href={s.medium} rel="noopener me" target="_blank">Medium</a> : null}
          </span>
        </div>
      </div>
    </footer>
  )
}
