import type { Field, GlobalConfig } from 'payload'

import { publishedOrSignedIn, signedIn } from '@/access'
import { BUTTON_LABEL_MAX, buttonsField } from '@/fields/button'
import { LINK_CHECK, siteLink } from '@/fields/validators'
import { closedRows } from '@/fields/closed'
import { withPreview } from '@/lib/preview'
import { MENU } from '@/lib/menu'

/** ADR-0044. Exported for the REQ-004 test. */
export const headerAccess = {
  read: publishedOrSignedIn, // REQ-046; REQ-098: visitors never read a draft
  update: signedIn, // REQ-046
  readVersions: signedIn, // REQ-046
} satisfies GlobalConfig['access']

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
      ...closedRows('link', 'Link'),
    },
    fields: [
      {
        type: 'row',
        fields: [
          {
            name: 'label',
            label: 'Words',
            type: 'text',
            required: true,
            maxLength: BUTTON_LABEL_MAX,
          },
          {
            name: 'link',
            label: 'Goes to',
            type: 'text',
            required: true,
            validate: siteLink,
            admin: {
              description: 'A page on this site, like /#careers or /#catering, or https://…',
              components: { afterInput: [LINK_CHECK] }, // REQ-103
            },
          },
        ],
      },
    ],
  },
  // REQ-094 (Q178a): one, since a second doesn't fit next to the menu on laptops
  buttonsField({
    label: 'Highlighted button',
    maxRows: 1,
    description:
      'At the end of the header, for example "Enquire". On phones it shows in the menu, full width. No row: no button.',
  }),
]

/** ADR-0044; REQ-098 (Q214a): drafts that save themselves, previewed beside the form. */
export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Header',
  admin: { group: MENU.website, ...withPreview.admin },
  access: { ...headerAccess },
  versions: { ...withPreview.versions },
  fields: [...headerFields],
}
