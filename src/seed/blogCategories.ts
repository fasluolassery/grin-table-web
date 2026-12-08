import type { Payload } from 'payload'

/** ADR-0041 Q69: the proposal's three categories, in this order. */
export const STARTING_BLOG_CATEGORIES = ['Events', 'Chef specials', 'Articles'] as const

/** Adds the starting categories, but only to an empty list. REQ-038. */
export const seedBlogCategories = async (payload: Payload): Promise<'added' | 'skipped'> => {
  const { totalDocs } = await payload.count({ collection: 'blog-categories' })
  if (totalDocs > 0) return 'skipped'
  for (const name of STARTING_BLOG_CATEGORIES) {
    await payload.create({ collection: 'blog-categories', data: { name } })
  }
  return 'added'
}
