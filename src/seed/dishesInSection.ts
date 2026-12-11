import { tmpdir } from 'node:os'

import type { Payload } from 'payload'

import { oldRecords } from './oldRecords'

/** The old Signature dishes records, as MongoDB holds them (ADR-0051). */
const OLD = ['signature-dishes', '_signature-dishes_versions'] as const

export type DishesResult = {
  /** How many dishes were moved into the section. */
  moved: number
  /** Dishes that were never published, so the site didn't show them: kept in the backup only. */
  leftOut: string[]
  /** Why nothing was done, if so. */
  waiting: string | null
  backup: string | null
  removed: string[]
}

/**
 * REQ-112 (ADR-0062 Q257a): moves the published signature dishes, in their order, into the
 * Home page's Signature dishes section, while that section has none, and publishes it. Then,
 * once the section has dishes, saves the old records to a backup file and removes them.
 * It waits, changing nothing, while the Home page has unpublished changes (they would be
 * published with it) or has no Signature dishes section. Safe to run again.
 */
export async function moveDishesIntoSection(
  payload: Payload,
  backupDir = tmpdir(),
): Promise<DishesResult> {
  const result: DishesResult = { moved: 0, leftOut: [], waiting: null, backup: null, removed: [] }
  const old = await oldRecords(payload, OLD)
  if (!old) return result

  const { docs: latest } = await payload.db.findGlobalVersions({
    global: 'home-page',
    where: { latest: { equals: true } },
    limit: 1,
  })
  if (latest[0]?.version?._status === 'draft')
    return {
      ...result,
      waiting:
        'The Home page has unpublished changes. Publish or discard them first, then run this again.',
    }

  const page = await payload.findGlobal({ slug: 'home-page', depth: 0, draft: false })
  const sections = page.sections ?? []
  const section = sections.find((b) => b.blockType === 'dishes')
  if (!section)
    return { ...result, waiting: 'The Home page has no Signature dishes section. Add one first.' }

  const published = old.docs.filter((d) => d._status === 'published' && d.photo)
  result.leftOut = old.docs.filter((d) => !published.includes(d)).map((d) => String(d.name))
  if (!section.dishes?.length && published.length) {
    section.dishes = published.map((d) => ({ name: String(d.name), photo: String(d.photo) }))
    await payload.updateGlobal({
      slug: 'home-page',
      data: { sections, _status: 'published' },
    })
    result.moved = published.length
  }

  // Nothing is removed unless the section now holds dishes.
  const after = await payload.findGlobal({ slug: 'home-page', depth: 0, draft: false })
  if (!after.sections?.find((b) => b.blockType === 'dishes')?.dishes?.length) return result

  const { backup, removed } = await old.backUpAndRemove(backupDir, 'signature-dishes')
  return { ...result, backup, removed }
}
