import type { CollectionConfig, Field } from 'payload'

import { anyone, signedIn } from '@/access'
import { checkUpload, IMAGE_TYPES, VIDEO_TYPES } from '@/fields/uploads'
import { blockDeleteWhenUsed } from '@/hooks/blockDeleteWhenUsed'

/** Fields we declare. Exported for the REQ-004 test. */
export const mediaFields: Field[] = [
  {
    name: 'alt', // REQ-006
    type: 'text',
    required: true,
  },
]

/** Exported for the REQ-004 test. */
export const mediaAccess = {
  read: anyone, // REQ-013
  create: signedIn, // REQ-012
  update: signedIn, // REQ-012
  delete: signedIn, // REQ-012
} satisfies CollectionConfig['access']

/** REQ-054 (ADR-0047 Q91a): every place that can use a file. */
const blockDeleteWhenFileUsed = blockDeleteWhenUsed({
  thing: 'file',
  advice: 'Remove it from them first.',
  usedBy: [
    { collection: 'team-members', field: 'photo', one: 'team member', many: 'team members' },
    { collection: 'gallery-photos', field: 'photo', one: 'gallery photo', many: 'gallery photos' },
    { collection: 'banquet-spaces', field: 'photos', one: 'banquet space', many: 'banquet spaces' },
    {
      collection: 'catering-services',
      field: ['icon', 'photo'],
      one: 'catering service',
      many: 'catering services',
    },
    {
      collection: 'posts',
      field: ['coverImage', 'meta.image'],
      richText: ['body'],
      one: 'post',
      many: 'posts',
    },
    {
      collection: 'branch-link-platforms',
      field: 'icon',
      one: 'branch link platform',
      many: 'branch link platforms',
    },
    {
      collection: 'social-platforms',
      field: 'icon',
      one: 'social platform',
      many: 'social platforms',
    },
  ],
  usedByGlobals: [
    { global: 'site-details', field: ['logo.onLight', 'logo.onDark'], label: 'Site details' },
  ],
})

/** ADR-0019, ADR-0047. Rules come from src/access (ADR-0006). */
export const Media: CollectionConfig = {
  slug: 'media',
  access: { ...mediaAccess },
  fields: [...mediaFields],
  upload: {
    mimeTypes: [...IMAGE_TYPES, ...VIDEO_TYPES], // REQ-055
  },
  hooks: {
    beforeOperation: [checkUpload], // REQ-055, REQ-056
    beforeDelete: [blockDeleteWhenFileUsed], // REQ-054
  },
}
