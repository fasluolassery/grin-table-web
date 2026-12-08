import type { CollectionConfig, Field } from 'payload'

import { publishedOrSignedIn, signedIn } from '@/access'

/**
 * ADR-0039. Admins and editors manage catering services; the public sees only published ones.
 * Exported for the REQ-004 test.
 */
export const cateringServicesAccess = {
  read: publishedOrSignedIn, // REQ-014
  create: signedIn, // REQ-028
  update: signedIn, // REQ-028 (also guards drag-to-reorder, REQ-016)
  delete: signedIn, // REQ-028
  readVersions: signedIn, // REQ-015
} satisfies CollectionConfig['access']

/** REQ-029: the icon types allowed. */
export const ICON_MIME_TYPES = ['image/svg+xml', 'image/png'] as const

/** REQ-028, REQ-029. Exported for the REQ-004 test. */
export const cateringServiceFields: Field[] = [
  {
    name: 'name',
    type: 'text',
    required: true,
    admin: { description: 'For example: Weddings' },
  },
  {
    name: 'description',
    label: 'Short description',
    type: 'textarea',
    required: true,
    maxLength: 300,
  },
  {
    name: 'icon',
    type: 'upload',
    relationTo: 'media',
    // REQ-029. Payload applies this in the picker and when saving.
    filterOptions: { mimeType: { in: [...ICON_MIME_TYPES] } },
    admin: { description: 'Optional. An SVG or PNG icon from the designer.' },
  },
  {
    name: 'photo',
    type: 'upload',
    relationTo: 'media',
    // Images only.
    filterOptions: { mimeType: { contains: 'image/' } },
    admin: { description: 'Optional.' },
  },
]

/** ADR-0039, following ADR-0032: drafts and versions, drag-to-reorder, no web address (Q61 open). */
export const CateringServices: CollectionConfig = {
  slug: 'catering-services',
  labels: { singular: 'Catering service', plural: 'Catering services' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'icon', '_status'],
  },
  access: { ...cateringServicesAccess },
  versions: { drafts: true }, // REQ-015
  orderable: true, // REQ-016
  fields: [...cateringServiceFields],
}
