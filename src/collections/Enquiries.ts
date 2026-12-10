import { createHash } from 'node:crypto'

import {
  APIError,
  type CollectionBeforeOperationHook,
  type CollectionConfig,
  type DateFieldValidation,
  type Field,
  type FieldAccess,
  type PayloadRequest,
  type RelationshipFieldValidation,
  type TextFieldSingleValidation,
} from 'payload'
import { text } from 'payload/shared'

import { adminOnly, anyone, nobody, signedIn } from '@/access'
import { existsIn } from '@/fields/validators'
import { PAGE_WORDS } from '@/globals/pageWords'
import { blockOf, shown } from '@/lib/blocks'
import { TRAP_FIELD } from '@/lib/enquiryForm'

/** ADR-0054 Q113a. Fixed in code: the admin filters by these. */
export const ENQUIRY_STATUSES = [
  { label: 'New', value: 'new' },
  { label: 'Called', value: 'called' },
  { label: 'Done', value: 'done' },
] as const

/** Fixed in code (Q117a): the form asks different questions for each. */
export const ENQUIRY_TYPES = [
  { label: 'Catering', value: 'catering' },
  { label: 'Banquet booking', value: 'banquet' },
] as const

/** Q120a. */
export const ENQUIRIES_PER_HOUR = 5
export { TRAP_FIELD }

/** ADR-0054 Q113a. Exported for the REQ-004 test. */
export const enquiriesAccess = {
  create: anyone, // REQ-068: anyone can send the form
  read: signedIn, // REQ-069
  update: signedIn, // REQ-069 (only the status can change)
  delete: adminOnly, // REQ-069
} satisfies CollectionConfig['access']

/** The visitor's answers are kept as sent: nobody edits them afterwards. REQ-069. */
const asSent: { update: FieldAccess } = { update: nobody }

type EnquiryWords = (typeof PAGE_WORDS)['enquiry']

/**
 * REQ-091 (Q159a): the enquiry words from Home page settings, read once per request, so
 * the server's messages are the editors' wording too.
 */
const formFor = async (req: PayloadRequest) => {
  const cached = req.context.enquiryForm as { words: EnquiryWords; open: boolean } | undefined
  if (cached) return cached
  const page = await req.payload.findGlobal({ slug: 'home-page', depth: 0, req })
  // REQ-097: the page has one enquiry form block (or none, then v15's words).
  const form = blockOf(page, 'enquiry')
  const found = {
    words: { ...PAGE_WORDS.enquiry, ...(form?.words ?? {}) } as EnquiryWords,
    open: shown(form), // REQ-093: on the page and switched on
  }
  req.context.enquiryForm = found
  return found
}
const wordsFor = async (req: PayloadRequest) => (await formFor(req)).words

/** Q118a: an Indian mobile, +91 and 10 digits starting 6 to 9. Spaces and dashes are fine. */
export const INDIAN_MOBILE_PATTERN = /^(?:\+?91|0)?[6-9]\d{9}$/
const indianMobile: TextFieldSingleValidation = async (value, options) => {
  const base = await text(value, options)
  if (base !== true) return base
  if (!value || INDIAN_MOBILE_PATTERN.test(value.replace(/[\s-]/g, ''))) return true
  return (await wordsFor(options.req)).mobileInvalid
}

/** Today's date in India, as YYYY-MM-DD. */
const todayInIndia = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now)

/** Q119a: on a new enquiry, the event is today or later (India time). */
const todayOrLater: DateFieldValidation = async (value, { operation, required, req }) => {
  if (!value) return required ? (await wordsFor(req)).dateMissing : true
  if (operation !== 'create') return true
  const day = todayInIndia(new Date(value))
  return day >= todayInIndia() ? true : (await wordsFor(req)).dateTooEarly
}

/** Required only for its own type of enquiry, and must be an item from its list. */
const forType =
  (type: 'catering' | 'banquet', list: 'catering-occasions' | 'banquet-occasions', label: string) =>
  (): RelationshipFieldValidation =>
  async (value, options) => {
    const data = options.data as { type?: string }
    if (data?.type === type && !value) return (await wordsFor(options.req)).occasionMissing
    return existsIn(list, label)(value, options)
  }

const onlyFor = (type: string) => (data: { type?: string }) => data?.type === type

/** REQ-068 to REQ-071. Exported for the REQ-004 test. */
export const enquiryFields: Field[] = [
  {
    name: 'status',
    type: 'select',
    options: [...ENQUIRY_STATUSES],
    defaultValue: 'new',
    required: true,
    // REQ-069: visitors can't set it; it always starts as New.
    access: { create: signedIn, update: signedIn },
    admin: { position: 'sidebar' },
  },
  {
    name: 'type',
    type: 'select',
    options: [...ENQUIRY_TYPES],
    required: true,
    access: asSent,
  },
  {
    type: 'row',
    fields: [
      { name: 'name', type: 'text', required: true, maxLength: 80, access: asSent },
      {
        name: 'mobile',
        type: 'text',
        required: true,
        validate: indianMobile,
        access: asSent,
      },
    ],
  },
  {
    type: 'row',
    fields: [
      {
        name: 'eventDate',
        label: 'Event date',
        type: 'date',
        required: true,
        validate: todayOrLater,
        access: asSent,
        admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
      },
      {
        name: 'guests',
        type: 'relationship',
        relationTo: 'guest-ranges',
        required: true,
        validate: existsIn('guest-ranges', 'Guest ranges'),
        access: asSent,
      },
    ],
  },
  {
    name: 'cateringOccasion',
    label: 'Occasion',
    type: 'relationship',
    relationTo: 'catering-occasions',
    validate: forType('catering', 'catering-occasions', 'Catering occasions')(),
    access: asSent,
    admin: { condition: onlyFor('catering') },
  },
  {
    name: 'venue',
    label: 'Venue or area',
    type: 'text',
    maxLength: 120,
    access: asSent,
    admin: { condition: onlyFor('catering') },
  },
  {
    name: 'banquetOccasion',
    label: 'Occasion',
    type: 'relationship',
    relationTo: 'banquet-occasions',
    validate: forType('banquet', 'banquet-occasions', 'Banquet occasions')(),
    access: asSent,
    admin: { condition: onlyFor('banquet') },
  },
  {
    // REQ-071: a one-way fingerprint of the sender's connection, for the hourly limit.
    // Never the address itself, and nobody can read it.
    name: 'source',
    type: 'text',
    index: true,
    access: { read: nobody, update: nobody },
    admin: { hidden: true },
  },
]

/** The visitor's connection, as the hosting proxy reports it. */
const connectionOf = (req: PayloadRequest) =>
  req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
  req.headers.get('x-real-ip')?.trim() ||
  'unknown'

export const fingerprint = (connection: string) =>
  createHash('sha256')
    .update(`${process.env.PAYLOAD_SECRET ?? ''}:${connection}`)
    .digest('hex')

/** REQ-071 (Q113a, Q120a), REQ-093: the trap field, the hourly limit and a closed form, for visitors only. */
const stopSpam: CollectionBeforeOperationHook = async ({ args, operation, req }) => {
  if (operation !== 'create' || req.user) return args
  const data = (args.data ?? {}) as Record<string, unknown>
  if (typeof data[TRAP_FIELD] === 'string' && data[TRAP_FIELD].trim()) {
    throw new APIError('Your enquiry could not be sent.', 400)
  }
  // REQ-093 (Q176a): no form on the page, no enquiries from visitors. Staff can still log one.
  const form = await formFor(req)
  if (!form.open) throw new APIError(form.words.formOff, 403)
  const source = fingerprint(connectionOf(req))
  const { totalDocs } = await req.payload.count({
    collection: 'enquiries',
    where: {
      source: { equals: source },
      createdAt: { greater_than: new Date(Date.now() - 60 * 60 * 1000).toISOString() },
    },
    overrideAccess: true,
    req,
  })
  if (totalDocs >= ENQUIRIES_PER_HOUR) {
    throw new APIError('Too many enquiries from here. Please call us instead.', 429)
  }
  args.data = { ...data, source } as typeof args.data
  return args
}

/** ADR-0054. No drafts or versions: an enquiry is a message, not content. */
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'type', 'eventDate', 'status', 'createdAt'],
    listSearchableFields: ['name', 'mobile'],
  },
  access: { ...enquiriesAccess },
  hooks: { beforeOperation: [stopSpam] },
  defaultSort: '-createdAt',
  fields: [...enquiryFields],
}
