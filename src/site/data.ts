import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import { hiddenAnchors, leadsToHidden } from '@/lib/blocks'
import { isPreview } from '@/site/preview'
import type { Media } from '@/payload-types'

/** ADR-0060: everything the page frame shows, read from the CMS in one go. */
export const getSite = cache(async () => {
  const payload = await getPayload({ config })
  // REQ-098: in preview, the latest drafts of the header and home page.
  const draft = await isPreview()
  const [header, details, page] = await Promise.all([
    payload.findGlobal({ slug: 'header', depth: 1, draft }),
    payload.findGlobal({ slug: 'site-details', depth: 1 }),
    payload.findGlobal({ slug: 'home-page', depth: 1, draft }),
  ])
  // REQ-093 (Q175a): links to a section switched off are left out wherever they are.
  const hidden = hiddenAnchors(page)
  const keep = (b: { link?: string | null } | null | undefined) => !leadsToHidden(b?.link, hidden)
  header.links = header.links?.filter(keep)
  header.buttons = header.buttons?.filter(keep)
  if (page.hero) page.hero.buttons = page.hero.buttons?.filter(keep)
  for (const block of page.sections ?? [])
    if (block.blockType === 'careers') block.buttons = block.buttons?.filter(keep)
  return { header, details, page }
})

export type Site = Awaited<ReturnType<typeof getSite>>

/**
 * REQ-102 (Q245a): the privacy page, or null while it has nothing to show. Visitors get the
 * published one only; in preview, the latest draft.
 */
export const getPrivacy = cache(async () => {
  const payload = await getPayload({ config })
  const page = await payload.findGlobal({
    slug: 'privacy-page',
    depth: 0,
    draft: await isPreview(),
  })
  return page.title && page.parts?.length ? page : null
})

export const media = (value: unknown): Media | null =>
  value && typeof value === 'object' && 'url' in value ? (value as Media) : null

/** REQ-087: an enquiry choice list, in the editors' order. */
export const getList = cache(
  async (collection: 'guest-ranges' | 'catering-occasions' | 'banquet-occasions') => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({ collection, sort: '_order', limit: 100, depth: 0 })
    return docs.map((d) => ({ id: String(d.id), name: d.name }))
  },
)
