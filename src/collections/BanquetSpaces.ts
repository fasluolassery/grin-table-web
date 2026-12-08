import type { CollectionAfterDeleteHook, CollectionConfig, Field } from 'payload'

import { publishedOrSignedIn, signedIn } from '@/access'
import { wholeNumber } from '@/fields/wholeNumber'

/**
 * ADR-0038. Admins and editors manage banquet spaces; the public sees only published ones.
 * Exported for the REQ-004 test.
 */
export const banquetSpacesAccess = {
  read: publishedOrSignedIn, // REQ-014
  create: signedIn, // REQ-025
  update: signedIn, // REQ-025 (also guards drag-to-reorder, REQ-016)
  delete: signedIn, // REQ-025
  readVersions: signedIn, // REQ-015
} satisfies CollectionConfig['access']

/** ADR-0038 Q53: fixed in code. */
export const SPACE_TYPES = [
  { label: 'Banquet hall', value: 'banquet-hall' },
  { label: 'Private dining room', value: 'private-dining' },
  { label: 'Board room', value: 'board-room' },
] as const

/** REQ-025. Exported for the REQ-004 test. */
export const banquetSpaceFields: Field[] = [
  {
    name: 'name',
    type: 'text',
    required: true,
    admin: { description: 'For example: Board Room' },
  },
  { name: 'type', type: 'select', required: true, options: [...SPACE_TYPES] },
  {
    name: 'capacity',
    type: 'number',
    required: true,
    min: 1,
    admin: { description: 'The most guests it holds, for example 24.', step: 1 },
    validate: wholeNumber('Capacity'),
  },
  {
    name: 'photos',
    type: 'upload',
    relationTo: 'media',
    hasMany: true,
    required: true,
    minRows: 1,
    // Images only. Payload applies this in the picker and when saving.
    filterOptions: { mimeType: { contains: 'image/' } },
  },
  { name: 'description', type: 'textarea', maxLength: 500 },
  {
    name: 'features',
    type: 'text',
    hasMany: true,
    maxRows: 12,
    maxLength: 60,
    admin: { description: 'Optional. Short items, for example: Projector' },
  },
]

type Ref = number | string | { id: number | string }

/**
 * REQ-027: remove a deleted space from every package's "available in" list.
 *
 * Edits the stored copies in place: the live document and the latest version (an
 * unpublished edit, if there is one). Going through payload.update instead would
 * create new versions and could publish over an editor's unpublished edit.
 * Older versions in the history keep the old list.
 */
export const removeFromPackages: CollectionAfterDeleteHook = async ({ id, req }) => {
  const collection = 'banquet-packages'
  const without = (list: null | Ref[] | undefined) =>
    (list ?? [])
      .map((ref) => (typeof ref === 'object' && ref !== null ? ref.id : ref))
      .filter((ref) => String(ref) !== String(id))

  const live = await req.payload.db.find<{ id: number | string; availableIn?: Ref[] | null }>({
    collection,
    where: { availableIn: { in: [id] } },
    limit: 0,
    pagination: false,
    req,
  })
  for (const doc of live.docs) {
    await req.payload.db.updateOne({
      collection,
      id: doc.id,
      data: { availableIn: without(doc.availableIn) },
      req,
    })
  }

  const latest = await req.payload.db.findVersions<{ availableIn?: Ref[] | null }>({
    collection,
    where: { and: [{ latest: { equals: true } }, { 'version.availableIn': { in: [id] } }] },
    limit: 0,
    pagination: false,
    req,
  })
  for (const v of latest.docs) {
    await req.payload.db.updateVersion({
      collection,
      id: v.id,
      versionData: { ...v, version: { ...v.version, availableIn: without(v.version.availableIn) } },
      req,
    })
  }
}

/** ADR-0038, following ADR-0032: drafts and versions, drag-to-reorder, no web address (Q56 open). */
export const BanquetSpaces: CollectionConfig = {
  slug: 'banquet-spaces',
  labels: { singular: 'Banquet space', plural: 'Banquet spaces' },
  admin: {
    useAsTitle: 'name',
    group: 'Banquet',
    defaultColumns: ['name', 'type', 'capacity', '_status'],
  },
  access: { ...banquetSpacesAccess },
  versions: { drafts: true }, // REQ-015
  orderable: true, // REQ-016
  hooks: { afterDelete: [removeFromPackages] }, // REQ-027
  fields: [...banquetSpaceFields],
}
