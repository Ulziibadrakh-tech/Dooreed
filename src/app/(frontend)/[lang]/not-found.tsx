import React from 'react'
import Link from 'next/link'

export default function NotFound() {
  return (
    <main id="main" style={{ minHeight: '70vh', display: 'flex', alignItems: 'center' }}>
      <div className="wrap">
        <p className="hero__eyebrow">404</p>
        <h1 className="hero__title" style={{ fontSize: 'var(--step-3)', marginBottom: '0.6em' }}>Page not found · Хуудас олдсонгүй</h1>
        <p className="lead">The page you are looking for may have moved. Please use the links below.</p>
        <p style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 24 }}>
          <Link className="btn" href="/">Home</Link>
          <Link className="btn btn--ghost" href="/ip-news-insights/">Insights</Link>
          <Link className="btn btn--ghost" href="/mn/">Монгол</Link>
        </p>
      </div>
    </main>
  )
}
