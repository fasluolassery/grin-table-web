import { writeFileSync } from 'node:fs'
import path from 'node:path'

import type { Payload } from 'payload'

/**
 * ADR-0062: shared by the one-off scripts that move content out of a removed list. They read
 * the old records straight from MongoDB, because the list is no longer in the CMS.
 */
export type Raw = Record<string, unknown> & { _order?: string; _status?: string; status?: string }

/** The few MongoDB calls used here. */
type Db = {
  listCollections: () => { toArray: () => Promise<{ name: string }[]> }
  collection: (name: string) => {
    find: (filter?: object) => { toArray: () => Promise<Raw[]> }
    drop: () => Promise<unknown>
  }
}

/** The old records of a removed list, in the list's order, or null if they are gone. */
export async function oldRecords(payload: Payload, names: readonly string[]) {
  const db = (payload.db as unknown as { connection: { db: Db } }).connection.db
  const existing = new Set((await db.listCollections().toArray()).map((c) => c.name))
  if (!existing.has(names[0])) return null
  const docs = await db.collection(names[0]).find().toArray()
  const ordered = docs.sort((a, b) => String(a._order ?? '').localeCompare(String(b._order ?? '')))

  /** Saves every named collection to one backup file, then removes them. */
  const backUpAndRemove = async (backupDir: string, label: string) => {
    const kept = names.filter((n) => existing.has(n))
    const backup: Record<string, unknown[]> = {}
    for (const name of kept) backup[name] = await db.collection(name).find().toArray()
    const file = path.join(backupDir, `${label}-backup-${Date.now()}.json`)
    writeFileSync(file, JSON.stringify(backup, null, 2))
    for (const name of kept) await db.collection(name).drop()
    return { backup: file, removed: kept }
  }
  return { docs: ordered, backUpAndRemove }
}

/** Plain values only: ids as strings, no row ids (Payload makes new ones). */
export const plain = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(plain)
  if (value && typeof value === 'object') {
    if ('toHexString' in value) return String(value)
    return Object.fromEntries(
      Object.entries(value)
        .filter(([k]) => k !== 'id' && k !== '_id')
        .map(([k, v]) => [k, plain(v)]),
    )
  }
  return value
}

/**
 * The Home page's sections as MongoDB holds them, with fields the CMS no longer has, such as
 * the gallery category each section picked (ADR-0053, REQ-090).
 */
export async function storedHomeSections(payload: Payload) {
  const db = (payload.db as unknown as { connection: { db: Db } }).connection.db
  const [page] = await db.collection('globals').find({ globalType: 'home-page' }).toArray()
  return ((page?.sections ?? []) as Raw[]).map((s) => s as Raw & { blockType?: string })
}
