import type { Field, GlobalConfig } from 'payload'
import { closedGroup, closedRows } from '@/fields/closed'

import { anyone, signedIn } from '@/access'
import { ICON_MIME_TYPES } from '@/fields/icon'
import { DAYS } from '@/lib/days'
import { existsIn, phone, phones, pinCode, time, webAddress } from '@/fields/validators'
import { MENU } from '@/lib/menu'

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

/**
 * REQ-033, REQ-048, REQ-050, REQ-111. In three tabs (ADR-0062): the restaurant, the brand, and
 * what search engines get. Tabs without names: the data is not nested under them.
 * Exported for the REQ-004 test.
 */
export const siteDetailsFields: Field[] = [
  {
    type: 'tabs',
    tabs: [
      {
        label: 'Restaurant',
        description:
          'Address, map, phones, hours and listing links. Shown in the footer, the Restaurant section and the phone menu.',
        fields: [
          // REQ-111 (ADR-0062 Q256a): the one restaurant. REQ-109: the address in parts.
          closedGroup({
            name: 'address',
            label: 'Address',
            type: 'group',
            fields: [
              {
                name: 'street',
                type: 'textarea',
                maxLength: 200,
                admin: {
                  rows: 2,
                  description: 'One or two lines, for example Central Plaza, Bypass Road',
                },
              },
              {
                type: 'row',
                fields: [
                  { name: 'town', type: 'text', maxLength: 60 },
                  { name: 'state', type: 'text', maxLength: 60 },
                  {
                    name: 'pinCode',
                    label: 'PIN code',
                    type: 'text',
                    maxLength: 6,
                    validate: pinCode,
                  },
                ],
              },
            ],
          }),
          {
            name: 'mapUrl',
            label: 'Google Maps link',
            type: 'text',
            validate: webAddress,
            admin: { description: 'The Get directions buttons open this.' },
          },
          {
            type: 'row',
            fields: [
              { name: 'latitude', type: 'number', min: -90, max: 90 },
              { name: 'longitude', type: 'number', min: -180, max: 180 },
            ],
          },
          {
            name: 'phones',
            label: 'Phone numbers',
            type: 'text',
            hasMany: true,
            maxRows: 5,
            validate: phones,
            admin: { description: 'The first one is the Call button. For example +91 95264 48899' },
          },
          {
            type: 'row',
            fields: [
              { name: 'email', type: 'email' },
              { name: 'whatsapp', label: 'WhatsApp number', type: 'text', validate: phone },
            ],
          },
          {
            name: 'hours',
            label: 'Opening hours',
            type: 'array',
            maxRows: 7,
            labels: { singular: 'Hours row', plural: 'Hours rows' },
            admin: {
              ...closedRows('hours', 'Hours row'),
              description: 'For example: every day, 11:30 to 00:00.',
            },
            fields: [
              { name: 'days', type: 'select', hasMany: true, required: true, options: [...DAYS] },
              {
                type: 'row',
                fields: [
                  { name: 'opens', type: 'text', required: true, validate: time },
                  {
                    name: 'closes',
                    type: 'text',
                    required: true,
                    validate: time,
                    admin: { description: '00:00 means midnight.' },
                  },
                ],
              },
            ],
          },
          {
            name: 'hoursNote',
            label: 'Hours note',
            type: 'text',
            maxLength: 120,
            admin: { description: 'Optional. For example: Hours may vary on holidays.' },
          },
          {
            name: 'links',
            label: 'Listing links',
            type: 'array',
            maxRows: 6,
            admin: {
              ...closedRows('web', 'Listing link'),
              description: 'Optional. The restaurant’s Zomato, Swiggy or Google page.',
            },
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'platform',
                    type: 'relationship',
                    relationTo: 'branch-link-platforms', // ADR-0042
                    required: true,
                    validate: existsIn('branch-link-platforms', 'Listing platforms'),
                  },
                  {
                    name: 'url',
                    label: 'Web address',
                    type: 'text',
                    required: true,
                    validate: webAddress,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        label: 'Brand',
        fields: [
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
              description:
                'For example Instagram. Zomato, Swiggy or Google pages go under Restaurant › Listing links.',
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
                  {
                    name: 'url',
                    label: 'Web address',
                    type: 'text',
                    required: true,
                    validate: webAddress,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        label: 'For search engines',
        fields: [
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
                admin: {
                  description: 'Optional. For Google. Edit the choices under Lists › Cuisines.',
                },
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
        ],
      },
    ],
  },
]

/** ADR-0040: no drafts, version history kept (Q65). */
export const SiteDetails: GlobalConfig = {
  slug: 'site-details',
  label: 'Site details',
  admin: { group: MENU.website },
  access: { ...siteDetailsAccess },
  versions: true, // REQ-032
  fields: [...siteDetailsFields],
}
