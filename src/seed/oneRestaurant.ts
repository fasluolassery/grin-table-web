import { writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import type { Payload } from 'payload'

/** The old Locations records, as MongoDB holds them (ADR-0040). */
const OLD = ['locations', '_locations_versions'] as const

type Raw = Record<string, unknown> & { _order?: string; status?: string }

/** The few MongoDB calls used here. */
type Db = {
  listCollections: () => { toArray: () => Promise<{ name: string }[]> }
  collection: (name: string) => {
    find: () => { toArray: () => Promise<Raw[]> }
    drop: () => Promise<unknown>
  }
}

/** Plain values only: ids as strings, no row ids (Payload makes new ones). */
const plain = (value: unknown): unknown => {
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

/** The fields that move from a location into Site details (REQ-111). */
const FIELDS = [
  'address',
  'mapUrl',
  'latitude',
  'longitude',
  'phones',
  'email',
  'whatsapp',
  'hours',
  'hoursNote',
  'links',
] as const

export type OneRestaurantResult = {
  moved: string | null
  backup: string | null
  removed: string[]
}

/**
 * REQ-111 (ADR-0062 Q256a): moves the main location (the first open one, in the list's order)
 * into Site details, while Site details has no address yet. Then, once Site details has an
 * address, saves the old records to a backup file and removes them. Safe to run again.
 */
export async function moveToOneRestaurant(
  payload: Payload,
  backupDir = tmpdir(),
): Promise<OneRestaurantResult> {
  const db = (payload.db as unknown as { connection: { db: Db } }).connection.db
  const existing = new Set((await db.listCollections().toArray()).map((c) => c.name))
  const result: OneRestaurantResult = { moved: null, backup: null, removed: [] }
  if (!existing.has('locations')) return result

  const all = await db.collection('locations').find().toArray()
  const ordered = all.sort((a, b) => String(a._order ?? '').localeCompare(String(b._order ?? '')))
  const main = ordered.find((l) => l.status === 'open') // coming-soon ones held only a name

  const details = await payload.findGlobal({ slug: 'site-details', depth: 0 })
  if (main && !details.address?.street?.trim()) {
    const data = Object.fromEntries(
      FIELDS.filter((f) => main[f] !== undefined && main[f] !== null).map((f) => [
        f,
        plain(main[f]),
      ]),
    )
    await payload.updateGlobal({ slug: 'site-details', data })
    result.moved = String(main.name ?? 'the location')
  }

  // Nothing is removed unless Site details now holds the restaurant's address.
  const after = await payload.findGlobal({ slug: 'site-details', depth: 0 })
  if (!after.address?.street?.trim()) return result

  const backup: Record<string, unknown[]> = {}
  for (const name of OLD)
    if (existing.has(name)) backup[name] = await db.collection(name).find().toArray()
  const file = path.join(backupDir, `locations-backup-${Date.now()}.json`)
  writeFileSync(file, JSON.stringify(backup, null, 2))
  result.backup = file
  for (const name of OLD)
    if (existing.has(name)) {
      await db.collection(name).drop()
      result.removed.push(name)
    }
  return result
}
