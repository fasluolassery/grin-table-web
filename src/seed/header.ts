import type { Payload } from 'payload'

/**
 * ADR-0044, ADR-0049: the header in Jafer's live home page v14
 * (docs/inputs/2026-12-09-home-page-v14.md), read on 9 Dec 2026.
 * The links point at home page sections.
 */
export const V14_HEADER = {
  links: [
    { label: 'Menu', link: '/#dishes' },
    { label: 'Restaurant', link: '/#restaurant' },
    { label: 'Catering & Banquets', link: '/#events' },
    { label: 'Team', link: '/#team' },
    { label: 'Careers', link: '/#careers' },
  ],
  // v14 removed reservations; the button opens the enquiry form.
  buttons: [{ label: 'Enquire', link: '/#enquiry', style: 'outline' }],
} as const

type Result = { links: 'added' | 'skipped'; button: 'added' | 'skipped' }

/** REQ-049: fills in only what is still empty, so it never overwrites an editor's changes. */
export const seedHeader = async (payload: Payload): Promise<Result> => {
  const header = await payload.findGlobal({ slug: 'header' })
  const result: Result = { links: 'skipped', button: 'skipped' }
  const data: Record<string, unknown> = {}
  if (!header.links?.length) {
    data.links = V14_HEADER.links.map((l) => ({ ...l }))
    result.links = 'added'
  }
  if (!header.buttons?.length) {
    data.buttons = V14_HEADER.buttons.map((b) => ({ ...b }))
    result.button = 'added'
  }
  // REQ-098: what the seed writes goes live.
  if (Object.keys(data).length)
    await payload.updateGlobal({ slug: 'header', data: { ...data, _status: 'published' } })
  return result
}
