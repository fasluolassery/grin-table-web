import type { Field, GlobalConfig } from 'payload'

import { anyone, signedIn } from '@/access'
import { webAddress } from '@/fields/validators'

/** ADR-0040 Q62, Q67.2. Exported for the REQ-004 test. */
export const siteDetailsAccess = {
  read: anyone, // REQ-033
  update: signedIn, // REQ-033
  readVersions: signedIn, // REQ-032
} satisfies GlobalConfig['access']

/** ADR-0040 Q67.2: brand-wide links. */
export const SOCIAL_PLATFORMS = [
  { label: 'Instagram', value: 'instagram' },
  { label: 'Facebook', value: 'facebook' },
  { label: 'YouTube', value: 'youtube' },
] as const

/** REQ-033. Exported for the REQ-004 test. */
export const siteDetailsFields: Field[] = [
  {
    name: 'socialLinks',
    label: 'Social links',
    type: 'array',
    maxRows: 6,
    admin: {
      description: 'Brand-wide. Each branch’s Zomato, Swiggy or Google page goes on its location.',
    },
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'platform', type: 'select', required: true, options: [...SOCIAL_PLATFORMS] },
          { name: 'url', label: 'Web address', type: 'text', required: true, validate: webAddress },
        ],
      },
    ],
  },
]

/** ADR-0040: no drafts, version history kept (Q65). */
export const SiteDetails: GlobalConfig = {
  slug: 'site-details',
  label: 'Site details',
  admin: { group: 'Contact & Location' },
  access: { ...siteDetailsAccess },
  versions: true, // REQ-032
  fields: [...siteDetailsFields],
}
