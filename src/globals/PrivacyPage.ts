import type { Field, GlobalConfig } from 'payload'

import { publishedOrSignedIn, signedIn } from '@/access'
import { closedRows } from '@/fields/closed'
import { withPreviewAt } from '@/lib/preview'
import { PRIVACY_PATH } from '@/lib/seo'
import { MENU } from '@/lib/menu'

/** REQ-102. Exported for the REQ-004 test. */
export const privacyPageAccess = {
  read: publishedOrSignedIn, // REQ-098: visitors never read a draft
  update: signedIn,
  readVersions: signedIn,
} satisfies GlobalConfig['access']

/** REQ-102 (Q248a): a heading, a short summary, then parts, each a heading and its text. */
export const privacyPageFields: Field[] = [
  {
    name: 'title',
    label: 'Page heading',
    type: 'text',
    required: true,
    maxLength: 60,
    admin: { description: 'Also the browser tab’s title.' },
  },
  {
    name: 'summary',
    type: 'textarea',
    maxLength: 300,
    admin: {
      description: 'One or two sentences under the heading. Also what search engines show.',
    },
  },
  {
    name: 'parts',
    type: 'array',
    minRows: 1,
    maxRows: 20,
    required: true,
    admin: {
      description: 'Shown in this order. Drag to reorder.',
      ...closedRows('part', 'Part'),
    },
    fields: [
      { name: 'heading', type: 'text', required: true, maxLength: 80 },
      {
        name: 'text',
        type: 'textarea',
        required: true,
        maxLength: 3000,
        admin: { description: 'A blank line starts a new paragraph.', rows: 6 },
      },
    ],
  },
]

/** REQ-102 (Q245a, Q246a): the privacy page. Until it is published, /privacy answers 404. */
export const PrivacyPage: GlobalConfig = {
  slug: 'privacy-page',
  label: 'Privacy page',
  admin: { group: MENU.website, ...withPreviewAt(PRIVACY_PATH).admin }, // REQ-115
  access: { ...privacyPageAccess },
  versions: { ...withPreviewAt(PRIVACY_PATH).versions },
  fields: privacyPageFields,
}
