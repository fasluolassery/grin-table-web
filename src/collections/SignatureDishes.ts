import { withPreview } from '@/lib/preview'
import type { CollectionConfig, Field } from 'payload'

import { publishedOrSignedIn, signedIn } from '@/access'

/**
 * ADR-0051. Admins and editors manage signature dishes; the public sees only published ones.
 * Exported for the REQ-004 test.
 */
export const signatureDishesAccess = {
  read: publishedOrSignedIn, // REQ-014
  create: signedIn, // REQ-064
  update: signedIn, // REQ-064 (also guards drag-to-reorder, REQ-016)
  delete: signedIn, // REQ-064
  readVersions: signedIn, // REQ-015
} satisfies CollectionConfig['access']

/** REQ-064, REQ-065 (Q114a: name and photo only, as v14). Exported for the REQ-004 test. */
export const signatureDishFields: Field[] = [
  {
    name: 'name',
    label: 'Dish name',
    type: 'text',
    required: true,
    maxLength: 60,
    admin: {
      description: 'For example: Mandi Platter. Also describes the photo for screen readers.',
    },
  },
  {
    name: 'photo',
    type: 'upload',
    relationTo: 'media',
    required: true,
    // REQ-065: images only. Payload applies this in the picker and when saving.
    filterOptions: { mimeType: { contains: 'image/' } },
    admin: {
      description:
        'Any shape. The site shows it in portrait (4:5), cropped around the focus point you set on the photo.',
    },
  },
]

/** ADR-0051, following ADR-0032: drafts and versions, drag-to-reorder, no web address. */
export const SignatureDishes: CollectionConfig = {
  slug: 'signature-dishes',
  labels: { singular: 'Signature dish', plural: 'Signature dishes' },
  admin: {
    ...withPreview.admin, // REQ-098 (Q217a): its drafts show in the home page preview
    useAsTitle: 'name',
    group: 'Menu',
    defaultColumns: ['photo', 'name', '_status'],
  },
  access: { ...signatureDishesAccess },
  versions: { ...withPreview.versions }, // REQ-015; REQ-098 (Q216a, Q217a): drafts save themselves
  orderable: true, // REQ-016
  fields: [...signatureDishFields],
}
