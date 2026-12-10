import type { CollectionConfig, Field, UploadConfig } from 'payload'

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
    {
      collection: 'signature-dishes',
      field: 'photo',
      one: 'signature dish',
      many: 'signature dishes',
    },
    {
      collection: 'event-videos',
      field: ['video', 'poster'],
      one: 'event video',
      many: 'event videos',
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
    {
      global: 'site-details',
      field: [
        'logo.onLight',
        'logo.onDark',
        'logo.emblem', // REQ-082
        'logo.compactOnDark',
        'logo.compactOnLight',
      ],
      label: 'Site details',
    },
    {
      global: 'home-page',
      field: [
        'hero.media',
        'hero.still',
        'hero.phoneMedia',
        'hero.phoneStill',
        'seo.shareImage', // REQ-089
      ],
      label: 'Home page',
    },
    // REQ-097: a section block's kitchen video and its still
    {
      global: 'home-page',
      array: 'sections',
      field: ['video', 'still', 'photo'], // REQ-104: a big photo
      label: 'Home page',
    },
  ],
})

/** ADR-0019, ADR-0047. Rules come from src/access (ADR-0006). */
/**
 * REQ-076 (ADR-0057 Q123.3a): smaller copies of every photo, at the widths v14 serves,
 * in WebP like v14. Payload skips a size wider than the original, and SVGs and videos.
 */
export const IMAGE_SIZES = [
  { name: 'w560', width: 560, formatOptions: { format: 'webp', options: { quality: 80 } } },
  { name: 'w1000', width: 1000, formatOptions: { format: 'webp', options: { quality: 80 } } },
  // REQ-107 (Q234a): sharp full-width photos on phones, whose screens are 2.5 to 3 times dense.
  { name: 'w1600', width: 1600, formatOptions: { format: 'webp', options: { quality: 80 } } },
] as const satisfies NonNullable<UploadConfig['imageSizes']>

export const Media: CollectionConfig = {
  slug: 'media',
  access: { ...mediaAccess },
  fields: [...mediaFields],
  upload: {
    mimeTypes: [...IMAGE_TYPES, ...VIDEO_TYPES], // REQ-055
    imageSizes: [...IMAGE_SIZES], // REQ-076
    staticDir: process.env.MEDIA_DIR || 'media', // REQ-077: tests set their own folder
  },
  hooks: {
    beforeOperation: [checkUpload], // REQ-055, REQ-056
    beforeDelete: [blockDeleteWhenFileUsed], // REQ-054
  },
}
