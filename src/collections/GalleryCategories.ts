import {
  APIError,
  type CollectionBeforeDeleteHook,
  type CollectionConfig,
  type Field,
} from 'payload'

import { anyone, signedIn } from '@/access'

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
export const blockDeleteWhenInUse: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const { totalDocs } = await req.payload.count({
    collection: 'gallery-photos',
    where: { category: { equals: id } },
    overrideAccess: true,
    req,
  })
  if (totalDocs > 0) {
    const photos = totalDocs === 1 ? '1 photo uses' : `${totalDocs} photos use`
    throw new APIError(
      `${photos} this category. Move them to another category first.`,
      409,
      null,
      true,
    )
  }
}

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
