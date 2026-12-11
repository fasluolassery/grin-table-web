import type { CollectionConfig, Field } from 'payload'

import { anyone, signedIn } from '@/access'
import { ICON_MIME_TYPES } from '@/fields/icon'
import { blockDeleteWhenUsed } from '@/hooks/blockDeleteWhenUsed'

/**
 * ADR-0042: the options of every data dropdown are editable lists, not code.
 * Admins and editors manage them; the public reads them. Exported for the REQ-004 test.
 */
export const listAccess = {
  read: anyone, // REQ-042
  create: signedIn, // REQ-042
  update: signedIn, // REQ-042 (also guards drag-to-reorder)
  delete: signedIn, // REQ-042
} satisfies CollectionConfig['access']

/** REQ-042, REQ-044. Exported for the REQ-004 test. */
export const listFields = (withIcon: boolean): Field[] => [
  { name: 'name', type: 'text', required: true, unique: true, maxLength: 40 },
  ...(withIcon
    ? [
        {
          name: 'icon',
          type: 'upload',
          relationTo: 'media',
          // REQ-044. Payload applies this in the picker and when saving.
          filterOptions: { mimeType: { in: [...ICON_MIME_TYPES] } },
          admin: { description: 'Optional. An SVG or PNG icon.' },
        } satisfies Field,
      ]
    : []),
]

const list = ({
  slug,
  singular,
  plural,
  description,
  withIcon = false,
  guard,
}: {
  slug: string
  singular: string
  plural: string
  description: string
  withIcon?: boolean
  guard: Parameters<typeof blockDeleteWhenUsed>[0]
}): CollectionConfig => ({
  slug,
  labels: { singular, plural },
  admin: { useAsTitle: 'name', group: false, description }, // REQ-115: Settings › Dropdown choices
  access: { ...listAccess },
  orderable: true, // REQ-042
  hooks: { beforeDelete: [blockDeleteWhenUsed(guard)] }, // REQ-043
  fields: listFields(withIcon),
})

export const BranchLinkPlatforms = list({
  slug: 'branch-link-platforms',
  // REQ-111: one restaurant, so these are its listing sites. The slug stays, so data doesn't move.
  singular: 'Listing platform',
  plural: 'Listing platforms',
  description: 'For the restaurant’s listing links on Site details, for example Zomato.',
  withIcon: true,
  guard: {
    thing: 'platform',
    usedByGlobals: [
      {
        global: 'site-details',
        array: 'links',
        field: 'platform',
        label: 'Site details',
        plural: true,
      },
    ],
  },
})

export const SocialPlatforms = list({
  slug: 'social-platforms',
  singular: 'Social platform',
  plural: 'Social platforms',
  description: 'For the brand-wide links on Site details, for example Instagram.',
  withIcon: true,
  guard: {
    thing: 'platform',
    usedByGlobals: [
      {
        global: 'site-details',
        array: 'socialLinks',
        field: 'platform',
        label: 'Site details',
        plural: true,
      },
    ],
  },
})

/** ADR-0054 Q117a: the enquiry form's choices. */
const enquiryList = (slug: string, singular: string, plural: string, field: string) =>
  list({
    slug,
    singular,
    plural,
    description: 'A choice in the enquiry form.',
    guard: {
      thing: singular.toLowerCase(),
      usedBy: [{ collection: 'enquiries', field, one: 'enquiry', many: 'enquiries' }],
    },
  })

export const GuestRanges = enquiryList('guest-ranges', 'Guest range', 'Guest ranges', 'guests')
export const CateringOccasions = enquiryList(
  'catering-occasions',
  'Catering occasion',
  'Catering occasions',
  'cateringOccasion',
)
export const BanquetOccasions = enquiryList(
  'banquet-occasions',
  'Banquet occasion',
  'Banquet occasions',
  'banquetOccasion',
)

/** REQ-105 (Q226a): what the restaurant serves, told to search engines. Starts empty (Q228). */
export const Cuisines = list({
  slug: 'cuisines',
  singular: 'Cuisine',
  plural: 'Cuisines',
  description: 'What the restaurant serves, for Google. Picked on Site details.',
  guard: {
    thing: 'cuisine',
    usedByGlobals: [
      { global: 'site-details', field: 'cuisines', label: 'Site details', plural: true },
    ],
  },
})

export const LISTS = [
  BranchLinkPlatforms,
  SocialPlatforms,
  GuestRanges,
  CateringOccasions,
  BanquetOccasions,
  Cuisines,
]
