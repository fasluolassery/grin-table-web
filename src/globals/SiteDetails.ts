import type { Field, GlobalConfig } from 'payload'
import { closedGroup, closedRows } from '@/fields/closed'

import { anyone, signedIn } from '@/access'
import { ICON_MIME_TYPES } from '@/fields/icon'
import { existsIn, webAddress } from '@/fields/validators'

/** ADR-0040 Q62, Q67.2. Exported for the REQ-004 test. */
export const siteDetailsAccess = {
  read: anyone, // REQ-033
  update: signedIn, // REQ-033
  readVersions: signedIn, // REQ-032
} satisfies GlobalConfig['access']

const logoUpload = (name: string, label: string, description: string): Field => ({
  name,
  label,
  type: 'upload',
  relationTo: 'media',
  filterOptions: { mimeType: { in: [...ICON_MIME_TYPES] } }, // REQ-048: SVG or PNG
  admin: { description },
})

/** REQ-033, REQ-048, REQ-050. Exported for the REQ-004 test. */
export const siteDetailsFields: Field[] = [
  {
    name: 'companyName',
    label: 'Company name',
    type: 'text',
    maxLength: 60,
    admin: {
      description:
        'Shown in the footer, for example "© 2026 Grin Table by Castle Restaurants". The year is added automatically.',
    }, // ADR-0045 Q85
  },
  // REQ-105 (Q221a, Q225a–Q227a): for search engines. Each is used only when filled in.
  {
    name: 'restaurantName',
    label: 'Restaurant name',
    type: 'text',
    maxLength: 60,
    admin: {
      description:
        'The name Google shows for the restaurant, spelled as on the Google Business Profile. Empty: no restaurant details are sent to search engines.',
    },
  },
  {
    type: 'row',
    fields: [
      {
        name: 'cuisines',
        type: 'relationship',
        relationTo: 'cuisines', // ADR-0042
        hasMany: true,
        validate: existsIn('cuisines', 'Cuisines'),
        admin: { description: 'Optional. For Google. Edit the choices under Lists › Cuisines.' },
      },
      {
        name: 'priceRange',
        label: 'Price range',
        type: 'text',
        maxLength: 30,
        admin: {
          description: 'Optional. For Google, for example ₹₹ or ₹500–₹1,000 per person.',
        },
      },
    ],
  },
  closedGroup({
    name: 'logo',
    label: 'Logo',
    type: 'group',
    admin: { description: 'SVG or PNG. All are optional.' }, // ADR-0044 Q78
    fields: [
      {
        type: 'row',
        fields: [
          logoUpload('onLight', 'For light backgrounds', 'Usually the dark-coloured logo.'),
          logoUpload(
            'onDark',
            'For dark backgrounds',
            'Usually the light-coloured logo, for use over photos.',
          ),
        ],
      },
      // REQ-082 (ADR-0060 Q145b, Q147a)
      logoUpload(
        'emblem',
        'Emblem',
        'The small mark on its own. Used for the browser tab icon and the opening animation; without it there is no animation and the tab shows the logo.',
      ),
      {
        type: 'row',
        fields: [
          logoUpload(
            'compactOnDark',
            'Compact, for dark backgrounds',
            'The logo without the tagline, shown in the header once the page is scrolled.',
          ),
          logoUpload(
            'compactOnLight',
            'Compact, for light backgrounds',
            'Without these, the header keeps the full logo when scrolled.',
          ),
        ],
      },
    ],
  }),
  {
    name: 'socialLinks',
    label: 'Social links',
    type: 'array',
    maxRows: 6,
    admin: {
      ...closedRows('web', 'Social link'),
      description: 'Brand-wide. Each branch’s Zomato, Swiggy or Google page goes on its location.',
    },
    fields: [
      {
        type: 'row',
        fields: [
          {
            name: 'platform',
            type: 'relationship',
            relationTo: 'social-platforms', // ADR-0042
            required: true,
            validate: existsIn('social-platforms', 'Social platforms'),
          },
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
  admin: { group: 'Site' },
  access: { ...siteDetailsAccess },
  versions: true, // REQ-032
  fields: [...siteDetailsFields],
}
