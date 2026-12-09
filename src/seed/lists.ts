import type { CollectionSlug, Payload } from 'payload'

/** ADR-0042: today's values, as the starting content of each list. */
export const STARTING_LISTS = {
  teams: ['Kitchen', 'Service', 'Management'],
  'branch-link-platforms': ['Zomato', 'Swiggy', 'Google'],
  'social-platforms': ['Instagram', 'Facebook', 'YouTube'],
  // ADR-0054 Q117a: v14's enquiry form, read on 9 Dec 2026.
  'guest-ranges': ['20 to 50', '50 to 100', '100 to 200', '200 or more'],
  'catering-occasions': ['Wedding', 'Family function', 'Office gathering', 'Other'],
  'banquet-occasions': [
    'Family celebration',
    'Birthday',
    'Engagement or wedding',
    'Corporate event',
    'Other',
  ],
} as const satisfies Partial<Record<CollectionSlug, readonly string[]>>

export type ListSlug = keyof typeof STARTING_LISTS

/** REQ-045: fills each list with its starting values, but only if that list is empty. */
export const seedLists = async (
  payload: Payload,
): Promise<Record<ListSlug, 'added' | 'skipped'>> => {
  const result = {} as Record<ListSlug, 'added' | 'skipped'>
  for (const [slug, names] of Object.entries(STARTING_LISTS) as [ListSlug, readonly string[]][]) {
    const { totalDocs } = await payload.count({ collection: slug })
    if (totalDocs > 0) {
      result[slug] = 'skipped'
      continue
    }
    for (const name of names) {
      await payload.create({ collection: slug, data: { name } })
    }
    result[slug] = 'added'
  }
  return result
}

/** The id of a list item by its name, or undefined. */
export const findListItem = async (payload: Payload, collection: ListSlug, name: string) => {
  const { docs } = await payload.find({
    collection,
    where: { name: { equals: name } },
    limit: 1,
    depth: 0,
  })
  return docs[0]?.id
}
