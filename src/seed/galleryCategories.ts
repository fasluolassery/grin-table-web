import type { Payload } from 'payload'

/** ADR-0053 Q111a: v14's two categories, in this order (replacing ADR-0036 Q48.2's four). */
export const STARTING_GALLERY_CATEGORIES = ['The Restaurant', 'Events'] as const

/**
 * Adds the starting categories, but only to an empty list, so a category an editor
 * renamed or deleted never comes back. REQ-023.
 */
export const seedGalleryCategories = async (payload: Payload): Promise<'added' | 'skipped'> => {
  const { totalDocs } = await payload.count({ collection: 'gallery-categories' })
  if (totalDocs > 0) return 'skipped'
  for (const name of STARTING_GALLERY_CATEGORIES) {
    await payload.create({ collection: 'gallery-categories', data: { name } })
  }
  return 'added'
}
