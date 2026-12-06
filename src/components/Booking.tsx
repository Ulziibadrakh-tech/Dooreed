'use client'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import type { Dict } from '@/lib/i18n'

type CType = { id: string | number; title: string; description?: string | null; durationMinutes: number; mode: string; price?: string | null }
type Day = { date: string; slots: string[] }

const addDays = (date: string, n: number) => {
  const d = new Date(date + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
const ubToday = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10)

export function Booking({ types, d, locale, enabled }: { types: CType[]; d: Dict; locale: string; enabled: boolean }) {
  const b = d.booking
  const tz = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Ulaanbaatar'
    } catch {
      return 'Asia/Ulaanbaatar'
    }
  }, [])
  const intl = locale === 'mn' ? 'mn-MN' : 'en-GB'
  const [type, setType] = useState<CType | null>(types.length === 1 ? types[0] : null)
  const [weekStart, setWeekStart] = useState(ubToday())
  const [days, setDays] = useState<Day[] | null>(null)
  const [date, setDate] = useState<string | null>(null)
  const [slot, setSlot] = useState<string | null>(null)
  const [state, setState] = useState<'idle' | 'sending' | 'requested' | 'confirmed' | 'error' | 'taken'>('idle')
  const [email, setEmail] = useState('')

  const load = useCallback(async () => {
    if (!type) return
    setDays(null)
    const r = await fetch(`/api/booking/slots?type=${type.id}&from=${weekStart}&days=7`, { cache: 'no-store' })
    const j = await r.json().catch(() => ({ days: [] }))
    setDays(j.days || [])
    const first = (j.days || []).find((x: Day) => x.slots.length)
    setDate((cur) => (cur && (j.days || []).some((x: Day) => x.date === cur && x.slots.length) ? cur : first?.date || null))
  }, [type, weekStart])
  useEffect(() => {
    load()
  }, [load])

  const timeFmt = new Intl.DateTimeFormat(intl, { hour: '2-digit', minute: '2-digit', timeZone: tz })
  const ubFmt = new Intl.DateTimeFormat(intl, { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ulaanbaatar' })
  const longFmt = new Intl.DateTimeFormat(intl, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: tz })
  const dayW = new Intl.DateTimeFormat(intl, { weekday: 'short', timeZone: 'UTC' })
  const dayN = new Intl.DateTimeFormat(intl, { day: 'numeric', timeZone: 'UTC' })
  const monthFmt = new Intl.DateTimeFormat(intl, { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const modeLabel = (m: string) => (m === 'phone' ? b.phone : m === 'office' ? b.office : b.video)

  if (!enabled) return <p className="form__status">{b.closed}</p>

  if (state === 'requested' || state === 'confirmed') {
    return (
      <div className="done" role="status">
        <h3>{state === 'confirmed' ? b.confirmedTitle : b.requestedTitle}</h3>
        <p>{slot ? longFmt.format(new Date(slot)) : ''} · {type?.title}</p>
        <p>{state === 'confirmed' ? b.confirmedText : b.requestedText} <strong>{email}</strong>.</p>
      </div>
    )
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!type || !slot) return
    setState('sending')
    const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>
    setEmail(data.email)
    try {
      const r = await fetch('/api/booking/book', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...data, type: type.id, start: slot, timezone: tz, locale }),
      })
      const j = await r.json().catch(() => ({}))
      if (r.ok) setState(j.status === 'confirmed' ? 'confirmed' : 'requested')
      else if (j.code === 'taken') {
        setState('taken')
        setSlot(null)
        load()
      } else setState('error')
    } catch {
      setState('error')
    }
  }

  const current = days?.find((x) => x.date === date)
  const today = ubToday()

  return (
    <div className="booking">
      <section className="bstep" aria-labelledby="b1">
        <div className="bstep__head">
          <h3 id="b1">1. {b.step1}</h3>
        </div>
        <div className="types">
          {types.map((ct) => (
            <button
              key={ct.id}
              type="button"
              className="type"
              aria-pressed={type?.id === ct.id}
              onClick={() => {
                setType(ct)
                setSlot(null)
              }}
            >
              <strong>{ct.title}</strong>
              <small>
                {ct.durationMinutes} {b.minutes} · {modeLabel(ct.mode)}
                {ct.price ? ` · ${ct.price}` : ''}
              </small>
              {ct.description ? <small style={{ display: 'block', marginTop: 8 }}>{ct.description}</small> : null}
            </button>
          ))}
        </div>
      </section>

      {type ? (
        <section className="bstep" aria-labelledby="b2">
          <div className="bstep__head">
            <h3 id="b2">2. {b.step2}</h3>
            <span>{monthFmt.format(new Date(weekStart + 'T12:00:00Z'))}</span>
          </div>
          <div className="weeknav">
            <button type="button" disabled={weekStart <= today} onClick={() => setWeekStart(addDays(weekStart, -7) < today ? today : addDays(weekStart, -7))}>
              ← {b.earlier}
            </button>
            <button type="button" onClick={() => setWeekStart(addDays(weekStart, 7))}>
              {b.later} →
            </button>
          </div>
          {!days ? (
            <p className="tzline">{b.loading}</p>
          ) : (
            <>
              <div className="days" role="group" aria-label={b.step2}>
                {days.map((x) => (
                  <button
                    key={x.date}
                    type="button"
                    className="day"
                    disabled={!x.slots.length}
                    aria-pressed={x.date === date}
                    onClick={() => {
                      setDate(x.date)
                      setSlot(null)
                    }}
                  >
                    <small>{dayW.format(new Date(x.date + 'T12:00:00Z'))}</small>
                    <strong>{dayN.format(new Date(x.date + 'T12:00:00Z'))}</strong>
                  </button>
                ))}
              </div>
              {current?.slots.length ? (
                <div className="times" role="group" aria-label={b.step2}>
                  {current.slots.map((s) => (
                    <button key={s} type="button" className="time" aria-pressed={slot === s} onClick={() => setSlot(s)} title={`${ubFmt.format(new Date(s))} ${b.officeTime}`}>
                      {timeFmt.format(new Date(s))}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="tzline">{b.noSlots}</p>
              )}
              <p className="tzline">
                {b.timesShownIn}: {tz.replace(/_/g, ' ')}
                {slot ? ` · ${ubFmt.format(new Date(slot))} ${b.officeTime}` : ''}
              </p>
              {state === 'taken' ? <p className="form__status" role="alert">{b.taken}</p> : null}
            </>
          )}
        </section>
      ) : null}

      {type && slot ? (
        <section className="bstep" aria-labelledby="b3">
          <div className="bstep__head">
            <h3 id="b3">3. {b.step3}</h3>
            <span>{longFmt.format(new Date(slot))}</span>
          </div>
          <form className="form" onSubmit={submit}>
            <div className="field"><label htmlFor="bk-name">{d.form.name} *</label><input id="bk-name" name="name" required autoComplete="name" /></div>
            <div className="field"><label htmlFor="bk-company">{d.form.company}</label><input id="bk-company" name="company" autoComplete="organization" /></div>
            <div className="field"><label htmlFor="bk-email">{d.form.email} *</label><input id="bk-email" name="email" type="email" required autoComplete="email" /></div>
            <div className="field"><label htmlFor="bk-phone">{d.form.phone}</label><input id="bk-phone" name="phone" type="tel" autoComplete="tel" /></div>
            <div className="field full"><label htmlFor="bk-country">{d.form.country}</label><input id="bk-country" name="country" autoComplete="country-name" /></div>
            <div className="field full"><label htmlFor="bk-topic">{b.topic}</label><textarea id="bk-topic" name="topic" /></div>
            <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
            <div className="full" style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <button className="btn arrow" type="submit" disabled={state === 'sending'}>
                {state === 'sending' ? d.form.sending : b.confirm}
              </button>
              <span className="form__note">{d.form.privacy}</span>
            </div>
            {state === 'error' ? <p className="form__status" role="alert">{b.error}</p> : null}
          </form>
        </section>
      ) : null}
    </div>
  )
}
