/** Test helper: empty the dropdown lists, fill them with their starting values, return ids by name. */
import { type ListSlug, STARTING_LISTS, seedLists } from '@/seed/lists'
import type { Payload } from 'payload'

export type ListIds = Record<ListSlug, Record<string, string>>

export const resetLists = async (payload: Payload): Promise<ListIds> => {
  const slugs = Object.keys(STARTING_LISTS) as ListSlug[]
  for (const slug of slugs) {
    await payload.db.deleteMany({ collection: slug, where: {} })
  }
  await seedLists(payload)
  const ids = {} as ListIds
  for (const slug of slugs) {
    const { docs } = await payload.find({ collection: slug, limit: 0, pagination: false, depth: 0 })
    ids[slug] = Object.fromEntries(docs.map((d) => [d.name, String(d.id)]))
  }
  return ids
}
