import { describe, expect, it } from 'vitest'
import { computeSlots, officeDate, officeInstant } from '../slots'

const config = {
  weekly: [{ day: '1', from: '10:00', to: '12:00' }],
  slotStep: 30,
  bufferMinutes: 15,
  minNoticeHours: 24,
  maxDaysAhead: 30,
}
const now = new Date('2026-12-01T00:00:00Z') // Tuesday 08:00 Ulaanbaatar

describe('computeSlots', () => {
  it('converts office time (UTC+8) to UTC', () => {
    expect(officeInstant('2026-12-07', 600).toISOString()).toBe('2026-12-07T02:00:00.000Z')
    expect(officeDate(new Date('2026-12-06T17:00:00Z'))).toBe('2026-12-07')
  })
  it('offers slots only on configured weekdays', () => {
    const days = computeSlots({ config, durationMinutes: 30, busy: [], fromDate: '2026-12-07', days: 2, now })
    expect(days[0].slots).toEqual([
      '2026-12-07T02:00:00.000Z',
      '2026-12-07T02:30:00.000Z',
      '2026-12-07T03:00:00.000Z',
      '2026-12-07T03:30:00.000Z',
    ])
    expect(days[1].slots).toEqual([])
  })
  it('blocks booked times plus buffer', () => {
    const busy = [{ start: '2026-12-07T02:30:00.000Z', end: '2026-12-07T03:00:00.000Z' }]
    const [d] = computeSlots({ config, durationMinutes: 30, busy, fromDate: '2026-12-07', days: 1, now })
    expect(d.slots).toEqual(['2026-12-07T03:30:00.000Z'])
  })
  it('respects closed days and minimum notice', () => {
    const closed = computeSlots({ config: { ...config, closedDates: [{ from: '2026-12-06T16:00:00.000Z' }] }, durationMinutes: 30, busy: [], fromDate: '2026-12-07', days: 1, now })
    expect(closed[0].slots).toEqual([])
    const late = computeSlots({ config, durationMinutes: 30, busy: [], fromDate: '2026-12-07', days: 1, now: new Date('2026-12-06T03:00:00Z') })
    expect(late[0].slots).toEqual(['2026-12-07T03:00:00.000Z', '2026-12-07T03:30:00.000Z'])
  })
  it('returns nothing when booking is disabled', () => {
    expect(computeSlots({ config: { ...config, bookingEnabled: false }, durationMinutes: 30, busy: [], fromDate: '2026-12-07', days: 1, now })).toEqual([])
  })
})
