import type { Payload } from 'payload'

/** ADR-0036 Q48.2: the proposal's four categories, in this order. */
export const STARTING_GALLERY_CATEGORIES = [
  'Interior',
  'Table settings',
  'Atmosphere',
  'Events',
] as const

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
