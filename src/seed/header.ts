import type { Payload } from 'payload'

/**
 * ADR-0044: the header in Jafer's home page v8 (docs/inputs/2026-12-08-home-page-v8.md),
 * read on 8 Dec 2026. The links point at home page sections until other pages exist.
 */
export const V8_HEADER = {
  links: [
    { label: 'Menu', link: '/#dishes' },
    { label: 'Restaurant', link: '/#restaurant' },
    { label: 'Catering', link: '/#catering' },
    { label: 'Banquets', link: '/#banquets' },
    { label: 'Team', link: '/#team' },
    { label: 'Careers', link: '/#careers' },
  ],
  // Q79a: points to the Reserve section until Q76 (how reservations work) is decided.
  button: { label: 'Reserve a table', link: '/#reserve' },
} as const

type Result = { links: 'added' | 'skipped'; button: 'added' | 'skipped' }

/** REQ-049: fills in only what is still empty, so it never overwrites an editor's changes. */
export const seedHeader = async (payload: Payload): Promise<Result> => {
  const header = await payload.findGlobal({ slug: 'header' })
  const result: Result = { links: 'skipped', button: 'skipped' }
  const data: Record<string, unknown> = {}
  if (!header.links?.length) {
    data.links = V8_HEADER.links.map((l) => ({ ...l }))
    result.links = 'added'
  }
  if (!header.button?.label && !header.button?.link) {
    data.button = { ...V8_HEADER.button }
    result.button = 'added'
  }
  if (Object.keys(data).length) await payload.updateGlobal({ slug: 'header', data })
  return result
}
