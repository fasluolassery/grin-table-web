import { DAYS } from '@/collections/Locations'
import type { Location } from '@/payload-types'

/** "11:30" -> "11:30 am", "00:00" -> "12:00 am", as v15 writes times. */
export const clock = (time: string) => {
  const [h, m] = time.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}

/** One line per hours row: the days, then "11:30 am to 12:00 am". */
export const hoursLines = (
  location: Location | undefined,
  words: { everyDay: string; until: string },
) =>
  (location?.hours ?? []).map((row) => ({
    days:
      row.days.length === DAYS.length
        ? words.everyDay
        : DAYS.filter((d) => row.days.includes(d.value))
            .map((d) => d.label)
            .join(', '),
    times: `${clock(row.opens)} ${words.until} ${clock(row.closes)}`,
  }))

/** "+91 95264 48899" -> "tel:+919526448899". */
export const telLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`

/** A link the editor typed: "/#dishes" on the home page becomes "#dishes" (no reload). */
export const pageLink = (link: string) => (link.startsWith('/#') ? link.slice(1) : link)
