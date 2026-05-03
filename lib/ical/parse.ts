import ICAL from 'ical.js'
import { toKstDate, addDays } from '@/lib/date'

export type ParsedEvent = {
  uid: string
  summary: string | null
  description: string | null
  checkIn: string
  checkOut: string
  rawIcs: string
}

function icalDateToKst(prop: ICAL.Property): string {
  const isDate = prop.getParameter('value') === 'DATE'
  if (isDate) {
    const val = prop.getFirstValue() as ICAL.Time
    return `${val.year}-${String(val.month).padStart(2, '0')}-${String(val.day).padStart(2, '0')}`
  }
  const time = prop.getFirstValue() as ICAL.Time
  return toKstDate(time.toJSDate())
}

function icalDtendToCheckout(prop: ICAL.Property): string {
  const isDate = prop.getParameter('value') === 'DATE'
  if (isDate) {
    const val = prop.getFirstValue() as ICAL.Time
    const dateStr = `${val.year}-${String(val.month).padStart(2, '0')}-${String(val.day).padStart(2, '0')}`
    return addDays(dateStr, -1)
  }
  const time = prop.getFirstValue() as ICAL.Time
  return toKstDate(time.toJSDate())
}

function strVal(vevent: ICAL.Component, name: string): string | null {
  const val = vevent.getFirstPropertyValue(name)
  if (typeof val !== 'string') return null
  return val || null
}

export function parseIcal(icsText: string): ParsedEvent[] {
  const jcal = ICAL.parse(icsText)
  const comp = new ICAL.Component(jcal)
  const vevents = comp.getAllSubcomponents('vevent')
  const results: ParsedEvent[] = []

  for (const vevent of vevents) {
    const uid = strVal(vevent, 'uid')
    if (!uid) continue

    const statusVal = strVal(vevent, 'status')
    if (statusVal?.toUpperCase() === 'CANCELLED') continue

    const dtstart = vevent.getFirstProperty('dtstart')
    const dtend = vevent.getFirstProperty('dtend')
    if (!dtstart || !dtend) continue

    results.push({
      uid,
      summary: strVal(vevent, 'summary'),
      description: strVal(vevent, 'description'),
      checkIn: icalDateToKst(dtstart),
      checkOut: icalDtendToCheckout(dtend),
      rawIcs: JSON.stringify(vevent.toJSON()),
    })
  }

  return results
}
