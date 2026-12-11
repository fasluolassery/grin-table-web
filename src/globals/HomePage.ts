import type {
  Block,
  Field,
  GlobalConfig,
  PayloadRequest,
  Tab,
  UploadFieldSingleValidation,
} from 'payload'
import { upload } from 'payload/shared'

import { publishedOrSignedIn, signedIn } from '@/access'
import { buttonsField } from '@/fields/button'
import { VIDEO_TYPES } from '@/fields/uploads'

import { closedGroup, closedRows } from '@/fields/closed'
import { ANSWER_MAX, MAX_QUESTIONS, QUESTION_KINDS } from '@/lib/enquiryForm'
import { withPreview } from '@/lib/preview'
import { SHARE_CARD_PATH } from '@/lib/seo'

import { wordFields, wordsGroup } from './pageWords'
import { MENU } from '@/lib/menu'

/** ADR-0050. Exported for the REQ-004 test. */
export const homePageAccess = {
  read: publishedOrSignedIn, // REQ-060; REQ-098: visitors never read a draft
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

/** REQ-104 (Q209a): a plain hero's background. Logic values: the page's CSS draws each one. */
export const HERO_BACKGROUNDS = [
  { label: 'Cream', value: 'cream' },
  { label: 'Dark green', value: 'green' },
] as const

/** REQ-093 (Q174a, Q177a): every section, the hero included, can be switched off. */
const showSwitch = (description: string): Field => ({
  name: 'show',
  label: 'Show on page',
  type: 'checkbox',
  defaultValue: true,
  admin: { description },
})
const SECTION_OFF =
  'Off: the section and every link to it are left out of the page. Its content is kept.'

/** The id a section's links jump to, like /#restaurant (REQ-097, ADR-0061 Q171a). */
export const ANCHOR_PATTERN = /^[a-z][a-z0-9-]*$/
/** Ids the page already uses for itself. */
const RESERVED_ANCHORS = ['top', 'main']

const anchor = (example: string, { required = true } = {}): Field => ({
  name: 'anchor',
  label: 'Link name',
  type: 'text',
  required,
  maxLength: 30,
  validate: (value: unknown) => {
    if (!required && (value === null || value === undefined || value === '')) return true
    if (typeof value !== 'string' || !value) return 'Add a link name.'
    if (!ANCHOR_PATTERN.test(value))
      return 'Use lowercase letters, numbers and dashes, starting with a letter.'
    if (RESERVED_ANCHORS.includes(value)) return `"${value}" is used by the page itself.`
    return true
  },
  admin: {
    description: `${required ? '' : 'Optional. '}Links jump to it as /#${example}. Lowercase letters, numbers and dashes.`,
  },
})

/** REQ-095 (Q179a): the core answers that can be optional. Type, name and mobile always are required. */
const requiredAnswers = closedGroup({
  name: 'required',
  label: 'Required answers',
  type: 'group',
  admin: {
    description:
      'Which answers a visitor must give. Type, name and mobile are always required, so the team can call back.',
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'eventDate', label: 'Event date', type: 'checkbox', defaultValue: true },
        { name: 'guests', label: 'Guests', type: 'checkbox', defaultValue: true },
        { name: 'occasion', label: 'Occasion', type: 'checkbox', defaultValue: true },
        { name: 'venue', label: 'Venue or area (catering)', type: 'checkbox', defaultValue: false },
      ],
    },
  ],
})

/** REQ-095 (Q180a to Q183a): questions editors add, shown after venue and before name. */
const extraQuestions: Field = {
  name: 'questions',
  label: 'Extra questions',
  type: 'array',
  maxRows: MAX_QUESTIONS,
  labels: { singular: 'Question', plural: 'Questions' },
  admin: {
    description: `Up to ${MAX_QUESTIONS}, after venue and before name. Each enquiry keeps a question's words as they were when it was sent.`,
    ...closedRows('question', 'Question'),
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'question', label: 'Question', type: 'text', required: true, maxLength: 80 },
        {
          name: 'kind',
          label: 'Answer',
          type: 'select',
          required: true,
          defaultValue: 'short',
          options: QUESTION_KINDS.map((k) => ({ ...k })),
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'forms',
          label: 'On the form for',
          type: 'select',
          hasMany: true,
          required: true,
          defaultValue: ['catering', 'banquet'],
          options: [
            { label: 'Catering', value: 'catering' },
            { label: 'Banquet booking', value: 'banquet' },
          ],
        },
        { name: 'required', label: 'Required', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'options',
      label: 'Choices',
      type: 'array',
      maxRows: 12,
      labels: { singular: 'Choice', plural: 'Choices' },
      validate: (rows: unknown, { siblingData }: { siblingData: unknown }) =>
        (siblingData as { kind?: string })?.kind === 'dropdown' &&
        (Array.isArray(rows) ? rows.length : 0) < 2
          ? 'A dropdown needs at least two choices.'
          : true,
      admin: {
        condition: (_, sibling) => sibling?.kind === 'dropdown',
        ...closedRows('option', 'Choice'),
      },
      fields: [
        {
          name: 'option',
          label: 'Choice',
          type: 'text',
          required: true,
          maxLength: ANSWER_MAX.dropdown,
        },
      ],
    },
  ],
}

/** A column's short facts (REQ-062; REQ-096 U3: Banquets too). */
const factsField: Field = {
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
}

/**
 * REQ-112 (ADR-0062 Q257a): the section's own dishes, a name and a photo each (REQ-064,
 * REQ-065, Q114a), drafted and published with the Home page. None: the section is left out.
 */
const dishesList: Field = {
  name: 'dishes',
  type: 'array',
  labels: { singular: 'Dish', plural: 'Dishes' },
  admin: {
    description:
      'In the order the carousel shows them; drag to reorder. With none, the section is left out.',
    ...closedRows('dish', 'Dish'),
  },
  fields: [
    {
      name: 'name',
      label: 'Dish name',
      type: 'text',
      required: true,
      maxLength: 60,
      admin: { description: 'For example: Mandi Platter. Shown in this list only.' },
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      required: true,
      // REQ-065: images only, in the picker and when saving.
      filterOptions: { mimeType: { contains: 'image/' } },
      admin: {
        description:
          'Any shape. The site shows it in portrait (4:5), cropped around the focus point you set on the photo. Its alt text describes it for screen readers.',
      },
    },
  ],
}

/**
 * REQ-113, REQ-114 (ADR-0062 Q257a): a section's own photos, in order, drafted and published
 * with the Home page. Each photo's description in Media is read aloud.
 */
const photosField = (label: string, whenNone: string): Field => ({
  name: 'photos',
  label,
  type: 'upload',
  relationTo: 'media',
  hasMany: true,
  filterOptions: { mimeType: { contains: 'image/' } },
  admin: {
    description: `In the order the carousel shows them; drag to reorder. Each photo’s description in the Media library is read aloud. ${whenNone}`,
  },
})

/** REQ-113 (REQ-017, Q157a, Q158a): the Team section's photos. */
const teamPhotos = photosField('Team photos', 'With none, the section is left out.')

/**
 * REQ-114 (ADR-0062 Q257a; REQ-066, REQ-067, Q115a): the Catering & Banquets section's own
 * videos, each a title, a video and its still image, in order. The length is read from the file.
 */
const eventVideos: Field = {
  name: 'videos',
  type: 'array',
  labels: { singular: 'Video', plural: 'Videos' },
  admin: {
    description: 'In the order the page shows them; drag to reorder. Optional.',
    ...closedRows('video', 'Video'),
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      maxLength: 60,
      admin: { description: 'For example: Business Conference' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'video',
          type: 'upload',
          relationTo: 'media',
          required: true,
          filterOptions: { mimeType: { in: [...VIDEO_TYPES] } },
        },
        {
          name: 'poster',
          label: 'Still image',
          type: 'upload',
          relationTo: 'media',
          required: true, // Q112a
          filterOptions: { mimeType: { contains: 'image/' } },
          admin: { description: 'Shown before the video plays.' },
        },
      ],
    },
  ],
}

/** REQ-097: v15's sections (Q172a), each a block that can be added, removed and moved. */
const v15Blocks: Block[] = [
  {
    slug: 'dishes',
    interfaceName: 'DishesBlock',
    labels: { singular: 'Signature dishes', plural: 'Signature dishes' },
    fields: [anchor('dishes'), label(), heading(), dishesList, wordsGroup('dishes')],
  },
  {
    slug: 'restaurant',
    interfaceName: 'RestaurantBlock',
    labels: { singular: 'The Restaurant', plural: 'The Restaurant' },
    fields: [
      anchor('restaurant'),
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
      photosField('Photos', 'Optional.'),
      wordsGroup('restaurant'),
    ],
  },
  {
    slug: 'events',
    interfaceName: 'EventsBlock',
    labels: { singular: 'Catering & Banquets', plural: 'Catering & Banquets' },
    fields: [
      anchor('events'),
      label(),
      heading(),
      closedGroup({
        name: 'catering',
        label: 'Catering column',
        type: 'group',
        fields: [
          heading('heading', 'Catering heading'),
          paragraph('text', 'Catering text'),
          factsField,
        ],
      }),
      closedGroup({
        name: 'banquets',
        label: 'Banquets column',
        type: 'group',
        fields: [
          heading('heading', 'Banquets heading'),
          paragraph('text', 'Banquets text'),
          factsField, // REQ-096 (U3)
        ],
      }),
      heading('photosHeading', 'Heading above the event photos'),
      eventVideos,
      photosField('Photos', 'Optional.'),
      wordsGroup('events'),
    ],
  },
  {
    // Q173a: its own block, so it can go anywhere
    slug: 'enquiry',
    interfaceName: 'EnquiryBlock',
    labels: { singular: 'Enquiry form', plural: 'Enquiry forms' },
    fields: [
      anchor('enquiry'),
      heading(),
      paragraph('intro', 'Intro'),
      requiredAnswers,
      extraQuestions,
      wordsGroup('enquiry'),
    ],
  },
  {
    slug: 'team',
    interfaceName: 'TeamBlock',
    labels: { singular: 'Team', plural: 'Team' },
    fields: [
      anchor('team'),
      label(),
      heading(),
      paragraph('intro', 'Intro'),
      teamPhotos,
      wordsGroup('team'),
    ],
  },
  {
    // REQ-104 (ADR-0061 Q210a, Q213a): one big photo across the page, like the facade
    slug: 'photo',
    interfaceName: 'PhotoBlock',
    labels: { singular: 'Big photo', plural: 'Big photos' },
    fields: [
      anchor('facade', { required: false }),
      {
        name: 'photo',
        label: 'Photo',
        type: 'upload',
        relationTo: 'media',
        required: true,
        filterOptions: { mimeType: { contains: 'image/' } },
        admin: {
          description:
            'Full width on laptops, taller on phones. Cropped around its focal point: open the photo and click what must stay in view.',
        },
      },
    ],
  },
  {
    slug: 'careers',
    interfaceName: 'CareersBlock',
    labels: { singular: 'Careers', plural: 'Careers' },
    fields: [
      anchor('careers'),
      label(),
      heading(),
      paragraph('text', 'Text'),
      buttonsField({ maxRows: 2, description: 'Up to two, side by side. No row: no button.' }),
    ],
  },
]

/** A closed block row says what it holds, like "Catering & Banquets: Our kitchen, at your venue · /#events". */
const sectionBlocks: Block[] = v15Blocks.map((block) => ({
  ...block,
  fields: [showSwitch(SECTION_OFF), ...block.fields],
  admin: {
    ...block.admin,
    components: {
      Label: {
        path: '@/components/admin/RowLabel#RowLabel',
        clientProps: { kind: 'section', fallback: block.labels?.singular },
      },
    },
  },
}))

type SectionRow = { blockType?: string; anchor?: string }

/**
 * REQ-097: link names are unique, so each link jumps to one section; and there is one
 * enquiry form, since the server reads its words for its own messages.
 */
const sectionsRules = (rows: unknown): string | true => {
  const list = (Array.isArray(rows) ? rows : []) as SectionRow[]
  const seen = new Set<string>()
  for (const row of list) {
    if (!row.anchor) continue
    if (seen.has(row.anchor))
      return `Two sections use the link name "${row.anchor}". Give each its own.`
    seen.add(row.anchor)
  }
  if (list.filter((r) => r.blockType === 'enquiry').length > 1)
    return 'The page can have one enquiry form.'
  return true
}

const sectionsField: Field = {
  name: 'sections',
  label: 'Sections',
  type: 'blocks',
  blocks: sectionBlocks,
  validate: sectionsRules,
  admin: { initCollapsed: true },
}

/** REQ-060 to REQ-062, REQ-097. The hero, the sections, search and shared words. */
const tabs: Tab[] = [
  {
    name: 'hero',
    label: 'Hero',
    fields: [
      showSwitch('Off: the page starts with the first section. The hero’s content is kept.'),
      {
        // REQ-104 (ADR-0061 Q209a, Q213a)
        name: 'background',
        label: 'Background',
        type: 'select',
        defaultValue: 'cream',
        options: [...HERO_BACKGROUNDS],
        admin: {
          description: 'Shows when the hero has no image or video. Dark green matches the footer.',
        },
      },
      {
        name: 'media',
        label: 'Image or video',
        type: 'upload',
        relationTo: 'media',
        admin: {
          description:
            'Optional: with none, the hero is plain on its background (Q213a). One image, or one video that plays muted on a loop (Q107a). An image is cropped around its focal point: open the image and click what must stay in view (Q207a).',
        },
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
      buttonsField({
        maxRows: 2,
        description:
          'Up to two, under the intro. The first one also decides when the phone bar appears.',
      }),
    ],
  },
  {
    // REQ-097 (ADR-0061 S1, Q170a): everything below the hero, as blocks
    label: 'Sections',
    description:
      'Everything below the hero, in this order. Drag to reorder; add or remove sections.',
    fields: [sectionsField],
  },
  {
    // REQ-089 (ADR-0060 Q149a): what search results and link previews show
    name: 'seo',
    label: 'Search & sharing',
    fields: [
      // REQ-106 (Q219a, Q220a): the result preview, length meters and share card
      {
        name: 'searchPreview',
        type: 'ui',
        admin: {
          components: {
            Field: {
              path: '@/components/admin/SearchPreview#SearchPreview',
              clientProps: { site: process.env.SITE_URL ?? '', card: SHARE_CARD_PATH },
            },
          },
        },
      },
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
        admin: {
          description:
            'Optional. Empty: a branded card made from the logo and headline (shown above).',
        },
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

/** ADR-0050; REQ-098 (Q214a): drafts that save themselves, previewed beside the form. */
export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Home page',
  admin: { group: MENU.website, ...withPreview.admin },
  access: { ...homePageAccess },
  versions: { ...withPreview.versions },
  fields: [...homePageFields],
}
