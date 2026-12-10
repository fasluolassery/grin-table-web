import type { Field, GlobalConfig, PayloadRequest, Tab, UploadFieldSingleValidation } from 'payload'
import { upload } from 'payload/shared'

import { anyone, signedIn } from '@/access'
import { buttonField } from '@/fields/button'
import { VIDEO_TYPES } from '@/fields/uploads'

import { wordFields, wordsGroup } from './pageWords'
import { closedGroup, closedRows } from '@/fields/closed'

/** ADR-0050. Exported for the REQ-004 test. */
export const homePageAccess = {
  read: anyone, // REQ-060
  update: signedIn, // REQ-060
  readVersions: signedIn, // REQ-060
} satisfies GlobalConfig['access']

const SHORT = 40 // small labels above headings
const HEADING = 80
const TEXT = 300

const label = (name = 'label'): Field => ({
  name,
  label: 'Small label',
  type: 'text',
  required: true,
  maxLength: SHORT,
  admin: { description: 'The small line above the heading, for example "From the kitchen".' },
})
const heading = (name = 'heading', title = 'Heading'): Field => ({
  name,
  label: title,
  type: 'text',
  required: true,
  maxLength: HEADING,
})
const paragraph = (name: string, title: string): Field => ({
  name,
  label: title,
  type: 'textarea',
  required: true,
  maxLength: TEXT,
})

/** REQ-090 (ADR-0060 Q151a): which gallery category feeds a section's photo carousel. */
const galleryCategory: Field = {
  name: 'galleryCategory',
  label: 'Gallery category',
  type: 'relationship',
  relationTo: 'gallery-categories',
  admin: {
    description:
      'Its published photos ticked "Show on home page" fill this section’s carousel. Empty: no photos.',
  },
}

const idOf = (ref: unknown) =>
  typeof ref === 'object' && ref !== null && 'id' in ref ? (ref as { id: unknown }).id : ref

const mimeTypeOf = async (ref: unknown, req: PayloadRequest) => {
  const id = idOf(ref)
  if (!id) return undefined
  const doc = await req.payload.findByID({
    collection: 'media',
    id: String(id),
    depth: 0,
    overrideAccess: true,
    req,
  })
  return doc.mimeType ?? undefined
}

/**
 * REQ-061, REQ-062: the still image is required when the file next to it is a video.
 * (The kind of file is checked by Payload through filterOptions; the media library
 * itself takes only images and videos.)
 */
const stillWhenVideo =
  (mediaField: string): UploadFieldSingleValidation =>
  async (value, options) => {
    const base = await upload(value, options)
    if (base !== true || value) return base
    const next = await mimeTypeOf(
      (options.siblingData as Record<string, unknown>)?.[mediaField],
      options.req,
    )
    return next?.startsWith('video/')
      ? 'A video needs a still image: shown while it loads and to visitors who turn off motion.'
      : true
  }

const stillImage = (
  mediaField: string,
  description: string,
  { name = 'still', label = 'Still image' } = {},
): Field => ({
  name,
  label,
  type: 'upload',
  relationTo: 'media',
  filterOptions: { mimeType: { contains: 'image/' } },
  validate: stillWhenVideo(mediaField),
  admin: { description },
})

/** REQ-060 to REQ-062. One tab per v14 section (Q108a). Exported for the REQ-004 test. */
const tabs: Tab[] = [
  {
    name: 'hero',
    label: 'Hero',
    fields: [
      {
        name: 'media',
        label: 'Image or video',
        type: 'upload',
        relationTo: 'media',
        admin: { description: 'One image, or one video that plays muted on a loop (Q107a).' },
      },
      stillImage('media', 'Needed when the hero is a video.'),
      {
        // REQ-075 (ADR-0057 Q123.1a, Q123.2a)
        name: 'phoneMedia',
        label: 'Image or video for phones',
        type: 'upload',
        relationTo: 'media',
        admin: {
          description:
            'Optional. A portrait version for phones. When empty, phones show the one above.',
        },
      },
      stillImage('phoneMedia', 'Needed when the phone version is a video.', {
        name: 'phoneStill',
        label: 'Still image for phones',
      }),
      { ...heading('headline', 'Headline') },
      paragraph('intro', 'Intro line'),
      {
        type: 'row',
        fields: [
          buttonField({ name: 'primaryButton', label: 'First button' }),
          buttonField({ name: 'secondaryButton', label: 'Second button' }),
        ],
      },
    ],
  },
  {
    name: 'dishes',
    label: 'Signature dishes',
    fields: [label(), heading(), wordsGroup('dishes')],
  },
  {
    name: 'restaurant',
    label: 'The Restaurant',
    fields: [
      label(),
      heading(),
      paragraph('intro', 'Intro'),
      {
        name: 'video',
        label: 'Kitchen video',
        type: 'upload',
        relationTo: 'media',
        filterOptions: { mimeType: { in: [...VIDEO_TYPES] } },
        admin: { description: 'Optional. Plays muted on a loop.' },
      },
      stillImage('video', 'Needed when there is a kitchen video.'),
      galleryCategory,
      wordsGroup('restaurant'),
    ],
  },
  {
    name: 'events',
    label: 'Catering & Banquets',
    fields: [
      label(),
      heading(),
      closedGroup({
        name: 'catering',
        label: 'Catering column',
        type: 'group',
        fields: [
          heading('heading', 'Catering heading'),
          paragraph('text', 'Catering text'),
          {
            name: 'facts',
            type: 'array',
            maxRows: 4,
            labels: { singular: 'Fact', plural: 'Facts' },
            admin: {
              description: 'Short facts, for example "Menus: Set and custom menus".',
              ...closedRows('fact', 'Fact'),
            },
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'label', type: 'text', required: true, maxLength: 20 },
                  { name: 'value', type: 'text', required: true, maxLength: 60 },
                ],
              },
            ],
          },
        ],
      }),
      closedGroup({
        name: 'banquets',
        label: 'Banquets column',
        type: 'group',
        fields: [heading('heading', 'Banquets heading'), paragraph('text', 'Banquets text')],
      }),
      heading('photosHeading', 'Heading above the event photos'),
      galleryCategory,
      wordsGroup('events'),
    ],
  },
  {
    name: 'enquiry',
    label: 'Enquiry form',
    fields: [heading(), paragraph('intro', 'Intro'), wordsGroup('enquiry')],
  },
  {
    name: 'team',
    label: 'Team',
    fields: [label(), heading(), paragraph('intro', 'Intro'), wordsGroup('team')],
  },
  {
    name: 'careers',
    label: 'Careers',
    fields: [
      label(),
      heading(),
      paragraph('text', 'Text'),
      buttonField({ name: 'button', label: 'Button' }),
    ],
  },
  {
    // REQ-089 (ADR-0060 Q149a): what search results and link previews show
    name: 'seo',
    label: 'Search & sharing',
    fields: [
      {
        name: 'title',
        label: 'Page title',
        type: 'text',
        required: true,
        maxLength: 70,
        admin: { description: 'The browser tab and the headline in search results.' },
      },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        required: true,
        maxLength: 200,
        admin: { description: 'The line under the headline in search results.' },
      },
      {
        name: 'shareTitle',
        label: 'Title for link previews',
        type: 'text',
        maxLength: 70,
        admin: { description: 'Optional. WhatsApp, Facebook and others. Empty: the page title.' },
      },
      {
        name: 'shareDescription',
        label: 'Description for link previews',
        type: 'textarea',
        maxLength: 200,
        admin: { description: 'Optional. Empty: the description above.' },
      },
      {
        name: 'shareImage',
        label: 'Image for link previews',
        type: 'upload',
        relationTo: 'media',
        filterOptions: { mimeType: { contains: 'image/' } },
        admin: { description: 'Optional. Empty: the hero image (or its still image).' },
      },
    ],
  },
  {
    // REQ-081 (ADR-0060 Q146a): words used all over the page
    name: 'shared',
    label: 'Shared words',
    description: 'Words the page uses in many places: menus, carousels, videos, footer.',
    fields: wordFields('shared'),
  },
]

export const homePageFields: Field[] = [{ type: 'tabs', tabs }]

/** ADR-0050: no drafts, version history kept, like Site details and Header. */
export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Home page',
  admin: { group: 'Site' },
  access: { ...homePageAccess },
  versions: true,
  fields: [...homePageFields],
}
