'use client'
import React, { useState } from 'react'
import type { Dict } from '@/lib/i18n'

export function ContactForm({ d, locale }: { d: Dict; locale: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle')
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setState('sending')
    const data = Object.fromEntries(new FormData(e.currentTarget).entries())
    try {
      const r = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...data, locale, page: window.location.pathname }),
      })
      setState(r.ok ? 'ok' : 'error')
    } catch {
      setState('error')
    }
  }
  if (state === 'ok') return <p className="form__status" role="status">{d.form.thanks}</p>
  const f = d.form
  return (
    <form className="form" onSubmit={onSubmit} noValidate={false}>
      <div className="field"><label htmlFor="cf-name">{f.name} *</label><input id="cf-name" name="name" required autoComplete="name" /></div>
      <div className="field"><label htmlFor="cf-company">{f.company}</label><input id="cf-company" name="company" autoComplete="organization" /></div>
      <div className="field"><label htmlFor="cf-email">{f.email} *</label><input id="cf-email" name="email" type="email" required autoComplete="email" /></div>
      <div className="field"><label htmlFor="cf-phone">{f.phone}</label><input id="cf-phone" name="phone" type="tel" autoComplete="tel" /></div>
      <div className="field"><label htmlFor="cf-country">{f.country}</label><input id="cf-country" name="country" autoComplete="country-name" /></div>
      <div className="field"><label htmlFor="cf-subject">{f.subject}</label><input id="cf-subject" name="subject" /></div>
      <div className="field full"><label htmlFor="cf-message">{f.message} *</label><textarea id="cf-message" name="message" required /></div>
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="full" style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <button className="btn arrow" type="submit" disabled={state === 'sending'}>{state === 'sending' ? f.sending : f.send}</button>
        <span className="form__note">{f.privacy}</span>
      </div>
      {state === 'error' ? <p className="form__status" role="alert">{f.error}</p> : null}
    </form>
  )
}
