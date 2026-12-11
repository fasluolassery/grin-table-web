import { tmpdir } from 'node:os'

import type { Payload } from 'payload'

import { oldRecords, plain } from './oldRecords'

/** The old Locations records, as MongoDB holds them (ADR-0040). */
const OLD = ['locations', '_locations_versions'] as const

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
  const result: OneRestaurantResult = { moved: null, backup: null, removed: [] }
  const old = await oldRecords(payload, OLD)
  if (!old) return result
  const main = old.docs.find((l) => l.status === 'open') // coming-soon ones held only a name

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

  const { backup, removed } = await old.backUpAndRemove(backupDir, 'locations')
  return { ...result, backup, removed }
}
