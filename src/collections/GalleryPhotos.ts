import { withPreview } from '@/lib/preview'
import type { CollectionConfig, Field } from 'payload'

import { publishedOrSignedIn, signedIn } from '@/access'
import { existsIn } from '@/fields/validators'

/**
 * ADR-0036. Admins and editors manage gallery photos; the public sees only published ones.
 * Exported for the REQ-004 test.
 */
export const galleryPhotosAccess = {
  read: publishedOrSignedIn, // REQ-014
  create: signedIn, // REQ-021
  update: signedIn, // REQ-021 (also guards drag-to-reorder, REQ-016)
  delete: signedIn, // REQ-021
  readVersions: signedIn, // REQ-015
} satisfies CollectionConfig['access']

/** REQ-021, REQ-022. Exported for the REQ-004 test. */
export const galleryPhotoFields: Field[] = [
  {
    name: 'photo',
    type: 'upload',
    relationTo: 'media',
    required: true,
    // REQ-022: images only. Payload applies this in the picker and when saving.
    filterOptions: { mimeType: { contains: 'image/' } },
  },
  {
    name: 'category',
    type: 'relationship',
    relationTo: 'gallery-categories',
    required: true,
    validate: existsIn('gallery-categories', 'Gallery categories'),
  },
  {
    name: 'caption',
    type: 'text',
    maxLength: 150,
    admin: { description: 'Optional. For example: Pack-up celebration for Chadangu' },
  },
  {
    name: 'showOnHome',
    label: 'Show on home page',
    type: 'checkbox',
    defaultValue: false,
    admin: { description: 'Include in the home page gallery section.' },
  },
]

/** ADR-0036, following ADR-0032: drafts and versions, drag-to-reorder, no web address. */
export const GalleryPhotos: CollectionConfig = {
  slug: 'gallery-photos',
  labels: { singular: 'Gallery photo', plural: 'Gallery photos' },
  admin: {
    ...withPreview.admin, // REQ-098 (Q217a): its drafts show in the home page preview
    useAsTitle: 'caption',
    group: 'Gallery',
    defaultColumns: ['photo', 'caption', 'category', 'showOnHome', '_status'],
  },
  access: { ...galleryPhotosAccess },
  versions: { ...withPreview.versions }, // REQ-015; REQ-098 (Q216a, Q217a): drafts save themselves
  orderable: true, // REQ-016
  fields: [...galleryPhotoFields],
}
