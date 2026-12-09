import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Location, Media } from '@/payload-types'

/** ADR-0060: everything the page frame shows, read from the CMS in one go. */
export const getSite = cache(async () => {
  const payload = await getPayload({ config })
  const [header, details, page, locations] = await Promise.all([
    payload.findGlobal({ slug: 'header', depth: 1 }),
    payload.findGlobal({ slug: 'site-details', depth: 1 }),
    payload.findGlobal({ slug: 'home-page', depth: 1 }),
    payload.find({
      collection: 'locations',
      where: { status: { equals: 'open' } },
      sort: '_order',
      limit: 1,
      depth: 1,
    }),
  ])
  return { header, details, page, location: locations.docs[0] as Location | undefined }
})

export type Site = Awaited<ReturnType<typeof getSite>>

/** An uploaded file, or nothing when the slot is empty or not loaded. */
export const media = (value: unknown): Media | null =>
  value && typeof value === 'object' && 'url' in value ? (value as Media) : null

/** Published items of a collection, in the order editors set (drag to order). */
export const getPublished = cache(
  async <T extends 'signature-dishes' | 'gallery-photos' | 'event-videos' | 'team-members'>(
    collection: T,
  ) => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection,
      where: { _status: { equals: 'published' } },
      sort: '_order',
      limit: 200,
      depth: 1,
    })
    return docs
  },
)
