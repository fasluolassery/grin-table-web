import type { CollectionConfig, Field } from 'payload'

import { anyone, signedIn } from '@/access'
import {
  existsIn,
  numberWhenOpen,
  phone,
  phonesWhenOpen,
  pinCodeWhenOpen,
  textareaWhenOpen,
  textWhenOpen,
  time,
  webAddress,
  webAddressWhenOpen,
} from '@/fields/validators'
import { closedRows } from '@/fields/closed'

/**
 * ADR-0040. Admins and editors manage locations (Q62); no drafts, so the public reads
 * everything saved, but not the history. Exported for the REQ-004 test.
 */
export const locationsAccess = {
  read: anyone, // REQ-032
  create: signedIn, // REQ-030
  update: signedIn, // REQ-030 (also guards drag-to-reorder)
  delete: signedIn, // REQ-030
  readVersions: signedIn, // REQ-032
} satisfies CollectionConfig['access']

export const DAYS = [
  { label: 'Monday', value: 'mon' },
  { label: 'Tuesday', value: 'tue' },
  { label: 'Wednesday', value: 'wed' },
  { label: 'Thursday', value: 'thu' },
  { label: 'Friday', value: 'fri' },
  { label: 'Saturday', value: 'sat' },
  { label: 'Sunday', value: 'sun' },
] as const

const showWhenOpen = { condition: (data: { status?: string }) => data?.status === 'open' }

/** REQ-030, REQ-031. Exported for the REQ-004 test. */
export const locationFields: Field[] = [
  {
    type: 'row',
    fields: [
      {
        name: 'name',
        type: 'text',
        required: true,
        unique: true,
        maxLength: 60,
        admin: { description: 'Usually the town or city, for example Perinthalmanna.' },
      },
      {
        name: 'status',
        type: 'select',
        required: true,
        defaultValue: 'open',
        options: [
          { label: 'Open', value: 'open' },
          { label: 'Coming soon', value: 'coming-soon' },
        ],
        admin: { description: 'Coming soon needs only the name.' },
      },
    ],
  },
  // REQ-109 (Q230a): in parts, so search engines match it; shown as lines on the page.
  {
    name: 'address',
    type: 'group',
    admin: showWhenOpen,
    fields: [
      {
        name: 'street',
        type: 'textarea',
        maxLength: 200,
        validate: textareaWhenOpen,
        admin: {
          rows: 2,
          description: 'One or two lines, for example Central Plaza, Bypass Road',
        },
      },
      {
        type: 'row',
        fields: [
          { name: 'town', type: 'text', maxLength: 60, validate: textWhenOpen },
          { name: 'state', type: 'text', maxLength: 60, validate: textWhenOpen },
          {
            name: 'pinCode',
            label: 'PIN code',
            type: 'text',
            maxLength: 6,
            validate: pinCodeWhenOpen,
          },
        ],
      },
    ],
  },
  {
    name: 'mapUrl',
    label: 'Google Maps link',
    type: 'text',
    validate: webAddressWhenOpen,
    admin: showWhenOpen,
  },
  {
    type: 'row',
    admin: showWhenOpen,
    fields: [
      { name: 'latitude', type: 'number', min: -90, max: 90, validate: numberWhenOpen },
      { name: 'longitude', type: 'number', min: -180, max: 180, validate: numberWhenOpen },
    ],
  },
  {
    name: 'phones',
    label: 'Phone numbers',
    type: 'text',
    hasMany: true,
    maxRows: 5,
    validate: phonesWhenOpen,
    admin: { ...showWhenOpen, description: 'At least one. For example +91 95264 48899' },
  },
  {
    type: 'row',
    admin: showWhenOpen,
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
      ...showWhenOpen,
      ...closedRows('hours', 'Hours row'),
      description: 'Optional until confirmed. For example: every day, 07:00 to 00:00.',
    },
    fields: [
      {
        name: 'days',
        type: 'select',
        hasMany: true,
        required: true,
        options: [...DAYS],
      },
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
    admin: { ...showWhenOpen, description: 'Optional. For example: Hours may vary on holidays.' },
  },
  {
    name: 'links',
    label: 'Branch links',
    type: 'array',
    maxRows: 6,
    admin: {
      ...showWhenOpen,
      ...closedRows('web', 'Branch link'),
      description: 'Optional. This branch’s Zomato, Swiggy or Google page.',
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
            validate: existsIn('branch-link-platforms', 'Branch link platforms'),
          },
          { name: 'url', label: 'Web address', type: 'text', required: true, validate: webAddress },
        ],
      },
    ],
  },
]

/** ADR-0040: no drafts but version history (Q65), drag-to-reorder (Q67.3), no web address (Q67.4). */
export const Locations: CollectionConfig = {
  slug: 'locations',
  labels: { singular: 'Location', plural: 'Locations' },
  admin: {
    useAsTitle: 'name',
    group: 'Contact & Location',
    defaultColumns: ['name', 'status', 'phones'],
    description: 'The first location in the list is the main branch.',
  },
  access: { ...locationsAccess },
  versions: true, // REQ-032: history and restore, no drafts
  orderable: true, // REQ-030
  fields: [...locationFields],
}
