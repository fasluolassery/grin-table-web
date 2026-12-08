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

/** REQ-027: remove a deleted space from every package's "available in" list. */
export const removeFromPackages: CollectionAfterDeleteHook = async ({ id, req }) => {
  const { docs } = await req.payload.find({
    collection: 'banquet-packages',
    where: { availableIn: { in: [id] } },
    depth: 0,
    draft: true,
    limit: 0,
    overrideAccess: true,
    pagination: false,
    req,
  })
  for (const pkg of docs) {
    const remaining = (pkg.availableIn ?? [])
      .map((s) => (typeof s === 'object' && s !== null ? s.id : s))
      .filter((s) => String(s) !== String(id))
    await req.payload.update({
      collection: 'banquet-packages',
      id: pkg.id,
      data: { availableIn: remaining },
      draft: pkg._status === 'draft',
      overrideAccess: true,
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
