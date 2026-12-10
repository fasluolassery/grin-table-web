import type { CollectionConfig, Field } from 'payload'

import { anyone, signedIn } from '@/access'
import { blockDeleteWhenUsed } from '@/hooks/blockDeleteWhenUsed'

/**
 * ADR-0036 Q48.1. Admins and editors manage categories; the public reads them
 * (for the site's filter buttons). Exported for the REQ-004 test.
 */
export const galleryCategoriesAccess = {
  read: anyone, // REQ-023
  create: signedIn, // REQ-023
  update: signedIn, // REQ-023 (also guards drag-to-reorder)
  delete: signedIn, // REQ-023
} satisfies CollectionConfig['access']

/** REQ-023. Exported for the REQ-004 test. */
export const galleryCategoryFields: Field[] = [
  {
    name: 'name',
    type: 'text',
    required: true,
    unique: true,
    maxLength: 40,
    admin: { description: 'For example: Interior' },
  },
]

/** REQ-024: a category that photos still use can't be deleted. */
export const blockDeleteWhenInUse = blockDeleteWhenUsed({
  thing: 'category',
  usedBy: [{ collection: 'gallery-photos', field: 'category', one: 'photo', many: 'photos' }],
  usedByGlobals: [
    {
      global: 'home-page',
      array: 'sections', // REQ-097: any section block's picker
      field: 'galleryCategory', // REQ-090
      label: 'Home page',
    },
  ],
})

/** ADR-0036: no drafts (Q48.5), drag-to-reorder (Q48.4), no web address. */
export const GalleryCategories: CollectionConfig = {
  slug: 'gallery-categories',
  labels: { singular: 'Gallery category', plural: 'Gallery categories' },
  admin: { useAsTitle: 'name', group: 'Gallery' },
  access: { ...galleryCategoriesAccess },
  orderable: true, // REQ-023
  hooks: { beforeDelete: [blockDeleteWhenInUse] }, // REQ-024
  fields: [...galleryCategoryFields],
}
