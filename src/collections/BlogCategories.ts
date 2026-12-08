import type { CollectionConfig, Field } from 'payload'

import { anyone, signedIn } from '@/access'
import { blockDeleteWhenUsed } from '@/hooks/blockDeleteWhenUsed'

/** ADR-0041 Q69, as gallery categories (ADR-0036). Exported for the REQ-004 test. */
export const blogCategoriesAccess = {
  read: anyone, // REQ-038
  create: signedIn, // REQ-038
  update: signedIn, // REQ-038 (also guards drag-to-reorder)
  delete: signedIn, // REQ-038
} satisfies CollectionConfig['access']

/** REQ-038. Exported for the REQ-004 test. */
export const blogCategoryFields: Field[] = [
  {
    name: 'name',
    type: 'text',
    required: true,
    unique: true,
    maxLength: 40,
    admin: { description: 'For example: Chef specials' },
  },
]

/** ADR-0041: no drafts, drag-to-reorder, in-use delete blocked. */
export const BlogCategories: CollectionConfig = {
  slug: 'blog-categories',
  labels: { singular: 'Blog category', plural: 'Blog categories' },
  admin: { useAsTitle: 'name', group: 'Blog' },
  access: { ...blogCategoriesAccess },
  orderable: true, // REQ-038
  hooks: {
    beforeDelete: [
      blockDeleteWhenUsed({
        thing: 'category',
        usedBy: [{ collection: 'posts', field: 'category', one: 'post', many: 'posts' }],
      }),
    ], // REQ-038
  },
  fields: [...blogCategoryFields],
}
