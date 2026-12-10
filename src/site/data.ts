import config from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import { hiddenAnchors, leadsToHidden } from '@/lib/blocks'
import { isPreview } from '@/site/preview'
import type { Location, Media } from '@/payload-types'

/** ADR-0060: everything the page frame shows, read from the CMS in one go. */
export const getSite = cache(async () => {
  const payload = await getPayload({ config })
  // REQ-098: in preview, the latest drafts of the header and home page.
  const draft = await isPreview()
  const [header, details, page, locations] = await Promise.all([
    payload.findGlobal({ slug: 'header', depth: 1, draft }),
    payload.findGlobal({ slug: 'site-details', depth: 1 }),
    payload.findGlobal({ slug: 'home-page', depth: 1, draft }),
    payload.find({
      collection: 'locations',
      where: { status: { equals: 'open' } },
      sort: '_order',
      limit: 1,
      depth: 1,
    }),
  ])
  // REQ-093 (Q175a): links to a section switched off are left out wherever they are.
  const hidden = hiddenAnchors(page)
  const keep = (b: { link?: string | null } | null | undefined) => !leadsToHidden(b?.link, hidden)
  header.links = header.links?.filter(keep)
  header.buttons = header.buttons?.filter(keep)
  if (page.hero) page.hero.buttons = page.hero.buttons?.filter(keep)
  for (const block of page.sections ?? [])
    if (block.blockType === 'careers') block.buttons = block.buttons?.filter(keep)
  return { header, details, page, location: locations.docs[0] as Location | undefined }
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

/** REQ-105 (Q225a): every open location, for search engines. */
export const getOpenLocations = cache(async () => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'locations',
    where: { status: { equals: 'open' } },
    sort: '_order',
    limit: 50,
    depth: 0,
  })
  return docs
})

/** An uploaded file, or nothing when the slot is empty or not loaded. */
export const media = (value: unknown): Media | null =>
  value && typeof value === 'object' && 'url' in value ? (value as Media) : null

/** REQ-098 (Q217a): published items only, except in preview, where drafts show too. */
const publishedUnlessPreview = async (): Promise<Where> =>
  (await isPreview()) ? {} : { _status: { equals: 'published' } }

/** Published items of a collection, in the order editors set (drag to order). */
export const getPublished = cache(
  async <T extends 'signature-dishes' | 'gallery-photos' | 'event-videos' | 'team-members'>(
    collection: T,
  ) => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection,
      draft: await isPreview(),
      where: await publishedUnlessPreview(),
      sort: '_order',
      limit: 200,
      depth: 1,
    })
    return docs
  },
)

/** REQ-090: a section's photos: published, ticked "Show on home page", in the editors' order. */
export const getGalleryPhotos = cache(async (category: unknown) => {
  const id = typeof category === 'object' && category ? (category as { id: string }).id : category
  if (!id) return []
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'gallery-photos',
    draft: await isPreview(),
    where: {
      ...(await publishedUnlessPreview()),
      showOnHome: { equals: true },
      category: { equals: id },
    },
    sort: '_order',
    limit: 200,
    depth: 1,
  })
  return docs.map((d) => media(d.photo)).filter((m): m is Media => Boolean(m))
})

/** REQ-087: an enquiry choice list, in the editors' order. */
export const getList = cache(
  async (collection: 'guest-ranges' | 'catering-occasions' | 'banquet-occasions') => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({ collection, sort: '_order', limit: 100, depth: 0 })
    return docs.map((d) => ({ id: String(d.id), name: d.name }))
  },
)
