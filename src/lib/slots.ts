/**
 * Appointment slot calculation.
 * Mongolia has used a fixed UTC+8 offset with no daylight saving since 2017,
 * so office-local times convert to UTC with a constant offset.
 */
export const OFFICE_OFFSET_MIN = 8 * 60

export type WeeklyRow = { day: string; from: string; to: string }
export type AvailabilityConfig = {
  bookingEnabled?: boolean | null
  weekly?: WeeklyRow[] | null
  slotStep?: number | null
  bufferMinutes?: number | null
  minNoticeHours?: number | null
  maxDaysAhead?: number | null
  closedDates?: { from: string; to?: string | null }[] | null
}
export type Busy = { start: string; end: string }

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** Office-local calendar date (YYYY-MM-DD) for a UTC instant. */
export function officeDate(d: Date): string {
  return new Date(d.getTime() + OFFICE_OFFSET_MIN * 60000).toISOString().slice(0, 10)
}

/** UTC instant for an office-local date + minutes after midnight. */
export function officeInstant(date: string, minutes: number): Date {
  const [y, mo, da] = date.split('-').map(Number)
  return new Date(Date.UTC(y, mo - 1, da, 0, minutes) - OFFICE_OFFSET_MIN * 60000)
}

function isClosed(date: string, closed: AvailabilityConfig['closedDates']) {
  return (closed || []).some((c) => {
    const from = officeDate(new Date(c.from))
    const to = c.to ? officeDate(new Date(c.to)) : from
    return date >= from && date <= to
  })
}

export function computeSlots(opts: {
  config: AvailabilityConfig
  durationMinutes: number
  busy: Busy[]
  fromDate: string
  days: number
  now?: Date
}): { date: string; slots: string[] }[] {
  const { config, durationMinutes, busy, fromDate, days } = opts
  const now = opts.now ?? new Date()
  const step = config.slotStep || 30
  const buffer = config.bufferMinutes ?? 15
  const earliest = now.getTime() + (config.minNoticeHours ?? 24) * 3600000
  const latestDate = officeDate(new Date(now.getTime() + (config.maxDaysAhead ?? 45) * 86400000))
  const busyRanges = busy.map((b) => [new Date(b.start).getTime() - buffer * 60000, new Date(b.end).getTime() + buffer * 60000])
  const out: { date: string; slots: string[] }[] = []
  if (config.bookingEnabled === false) return out

  for (let i = 0; i < days; i++) {
    const base = officeInstant(fromDate, 0)
    const date = officeDate(new Date(base.getTime() + i * 86400000 + 12 * 3600000))
    if (date > latestDate) break
    const weekday = String(new Date(date + 'T12:00:00Z').getUTCDay())
    const slots: string[] = []
    if (!isClosed(date, config.closedDates)) {
      for (const row of (config.weekly || []).filter((r) => r.day === weekday)) {
        const end = toMin(row.to)
        for (let m = toMin(row.from); m + durationMinutes <= end; m += step) {
          const s = officeInstant(date, m).getTime()
          const e = s + durationMinutes * 60000
          if (s < earliest) continue
          if (busyRanges.some(([bs, be]) => s < be && e > bs)) continue
          slots.push(new Date(s).toISOString())
        }
      }
    }
    out.push({ date, slots: Array.from(new Set(slots)).sort() })
  }
  return out
}
