import type { Field, GlobalConfig, TextFieldSingleValidation } from 'payload'
import { text } from 'payload/shared'

import { anyone, signedIn } from '@/access'
import { siteLink } from '@/fields/validators'

/** ADR-0044. Exported for the REQ-004 test. */
export const headerAccess = {
  read: anyone, // REQ-046
  update: signedIn, // REQ-046
  readVersions: signedIn, // REQ-046
} satisfies GlobalConfig['access']

const LABEL_MAX = 30

/** REQ-047: the button shows only when it has both words and a link. */
const bothOrNeither =
  (other: 'label' | 'link', message: string): TextFieldSingleValidation =>
  async (value, options) => {
    const button = (options.siblingData ?? {}) as Record<string, unknown>
    const otherValue = typeof button[other] === 'string' ? (button[other] as string).trim() : ''
    if (!value?.trim() && otherValue) return message
    // Keep Payload's own checks (maxLength) and, for the link, the link format.
    return other === 'label' ? siteLink(value, options) : text(value, options)
  }

/** REQ-046, REQ-047. Exported for the REQ-004 test. */
export const headerFields: Field[] = [
  {
    name: 'links',
    label: 'Links',
    type: 'array',
    maxRows: 8,
    admin: {
      description:
        'Shown in this order, in the header and in the footer’s Explore list. Drag to reorder.', // ADR-0045 Q84
      initCollapsed: true,
    },
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'label', label: 'Words', type: 'text', required: true, maxLength: LABEL_MAX },
          {
            name: 'link',
            label: 'Goes to',
            type: 'text',
            required: true,
            validate: siteLink,
            admin: {
              description: 'A page on this site, like /careers or /#catering, or https://…',
            },
          },
        ],
      },
    ],
  },
  {
    name: 'button',
    label: 'Highlighted button',
    type: 'group',
    admin: {
      description:
        'The button at the end of the header, for example "Reserve a table". Leave both empty to hide it.',
    },
    fields: [
      {
        type: 'row',
        fields: [
          {
            name: 'label',
            label: 'Words',
            type: 'text',
            maxLength: LABEL_MAX,
            validate: bothOrNeither('link', 'Add the words for the button, or clear its link.'),
          },
          {
            name: 'link',
            label: 'Goes to',
            type: 'text',
            validate: bothOrNeither('label', 'Add where the button goes, or clear its words.'),
          },
        ],
      },
    ],
  },
]

/** ADR-0044: no drafts, version history kept, like Site details. */
export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Header',
  admin: { group: 'Site' },
  access: { ...headerAccess },
  versions: true,
  fields: [...headerFields],
}
