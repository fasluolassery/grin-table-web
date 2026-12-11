import { tmpdir } from 'node:os'

import type { Payload } from 'payload'

import type { HomePage } from '@/payload-types'

import { oldRecords, type Raw } from './oldRecords'

type Section = NonNullable<HomePage['sections']>[number]

export type MoveResult = {
  /** How many items were moved into the section. */
  moved: number
  /** Items that were never published, so the site didn't show them: kept in the backup only. */
  leftOut: string[]
  /** Why nothing was done, if so. */
  waiting: string | null
  backup: string | null
  removed: string[]
}

/**
 * Why a move must wait: the Home page has unpublished changes, which publishing the move would
 * publish too. Null when it can go ahead.
 */
export async function homePageWaiting(payload: Payload) {
  const { docs } = await payload.db.findGlobalVersions({
    global: 'home-page',
    where: { latest: { equals: true } },
    limit: 1,
  })
  return docs[0]?.version?._status === 'draft'
    ? 'The Home page has unpublished changes. Publish or discard them first, then run this again.'
    : null
}

/**
 * ADR-0062 (Q257a): moves the published items of a removed list, in their order, into a
 * Home page section's own field, while that field is empty, and publishes the Home page.
 * Then, once the field holds something (or if the old list is empty), saves the old records
 * to a backup file and removes them. It waits, changing nothing, while the Home page has unpublished changes (they would
 * be published with it) or has no such section. Safe to run again.
 */
export async function moveIntoSection<B extends Section['blockType']>(
  payload: Payload,
  move: {
    /** The old collection and its versions, as MongoDB names them. */
    old: readonly [string, string]
    blockType: B
    /** The section's field that now holds the items. */
    field: keyof Extract<Section, { blockType: B }> & string
    /** What the section is called, for the message. */
    sectionName: string
    /** The field's value, from the published items in order. */
    value: (published: Raw[]) => unknown[]
    /** An item's name, for the list of those left out. */
    nameOf: (item: Raw) => string
  },
  backupDir = tmpdir(),
): Promise<MoveResult> {
  const result: MoveResult = { moved: 0, leftOut: [], waiting: null, backup: null, removed: [] }
  const old = await oldRecords(payload, move.old)
  if (!old) return result

  const waiting = await homePageWaiting(payload)
  if (waiting) return { ...result, waiting }

  const read = async () =>
    (await payload.findGlobal({ slug: 'home-page', depth: 0, draft: false })).sections ?? []
  const held = (sections: Section[]) => {
    const section = sections.find((b) => b.blockType === move.blockType) as
      Record<string, unknown> | undefined
    const value = section?.[move.field]
    return { section, count: Array.isArray(value) ? value.length : 0 }
  }

  const sections = await read()
  const { section, count } = held(sections)
  if (!section)
    return {
      ...result,
      waiting: `The Home page has no ${move.sectionName} section. Add one first.`,
    }

  const published = old.docs.filter((d) => d._status === 'published')
  const value = move.value(published)
  result.leftOut = old.docs.filter((d) => !published.includes(d)).map(move.nameOf)
  if (count === 0 && value.length) {
    section[move.field] = value
    await payload.updateGlobal({ slug: 'home-page', data: { sections, _status: 'published' } })
    result.moved = value.length
  }

  // Nothing is removed unless the section now holds something, or the old list was empty.
  if (old.docs.length > 0 && held(await read()).count === 0) return result

  const { backup, removed } = await old.backUpAndRemove(backupDir, move.old[0])
  return { ...result, backup, removed }
}
