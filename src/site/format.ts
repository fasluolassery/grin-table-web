import { DAYS } from '@/lib/days'
import type { SiteDetail } from '@/payload-types'

/** "11:30" -> "11:30 am", "00:00" -> "12:00 am", as v15 writes times. */
export const clock = (time: string) => {
  const [h, m] = time.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}

/**
 * One line per hours row: the days, then "11:30 am to 12:00 am". Given a word for
 * midnight (Q154a; REQ-096 U2: everywhere hours show), a 00:00 closing reads "11:30 am to midnight".
 */
export const hoursLines = (
  restaurant: Pick<SiteDetail, 'hours'> | undefined,
  words: { everyDay: string; until: string },
  midnight?: string,
) =>
  (restaurant?.hours ?? []).map((row) => ({
    days:
      row.days.length === DAYS.length
        ? words.everyDay
        : DAYS.filter((d) => row.days.includes(d.value))
            .map((d) => d.label)
            .join(', '),
    times: `${clock(row.opens)} ${words.until} ${midnight && row.closes === '00:00' ? midnight : clock(row.closes)}`,
  }))

/** "+91 95264 48899" or "095264 48899" -> "tel:+919526448899", so it works from abroad too. */
export const telLink = (phone: string) => {
  const digits = phone.replace(/[^\d+]/g, '')
  return `tel:${/^0\d{10}$/.test(digits) ? '+91' + digits.slice(1) : digits}`
}

/**
 * A link the editor typed: "/#dishes" on the home page becomes "#dishes" (no reload). On any
 * other page, such as "page not found" (REQ-100), it stays "/#dishes", so it leads home.
 */
export const pageLink = (link: string, onHome = true) =>
  onHome && link.startsWith('/#') ? link.slice(1) : link

/** "https://www.instagram.com/grintable_restaurant/" -> "@grintable_restaurant". */
export const handleOf = (url: string) => {
  const path = new URL(url).pathname.split('/').filter(Boolean)
  return path.length ? `@${path[path.length - 1]}` : url
}
