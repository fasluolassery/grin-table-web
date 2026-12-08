import type { CollectionConfig, Field } from 'payload'

import { openJobOrSignedIn, signedIn } from '@/access'
import { existsIn } from '@/fields/validators'

/**
 * ADR-0035. Admins and editors manage job openings; the public sees only published
 * openings whose closing date hasn't passed. Exported for the REQ-004 test.
 */
export const jobOpeningsAccess = {
  read: openJobOrSignedIn, // REQ-014, REQ-019
  create: signedIn, // REQ-018
  update: signedIn, // REQ-018
  delete: signedIn, // REQ-018
  readVersions: signedIn, // REQ-015
} satisfies CollectionConfig['access']

/** REQ-018. Exported for the REQ-004 test. */
export const jobOpeningFields: Field[] = [
  {
    name: 'title',
    label: 'Job title',
    type: 'text',
    required: true,
    admin: { description: 'For example: Commis Chef' },
  },
  {
    name: 'team',
    type: 'relationship',
    relationTo: 'teams', // ADR-0042
    required: true,
    validate: existsIn('teams', 'Teams'),
  },
  {
    name: 'jobType',
    label: 'Job type',
    type: 'relationship',
    relationTo: 'job-types', // ADR-0042
    required: true,
    validate: existsIn('job-types', 'Job types'),
  },
  {
    name: 'description',
    type: 'richText',
    required: true,
    admin: { description: 'Duties and requirements.' },
  },
  {
    name: 'howToApply',
    label: 'How to apply',
    type: 'textarea',
    maxLength: 500,
    admin: { description: 'For example: Send your CV to … or call …  Optional.' },
  },
  {
    name: 'closingDate',
    label: 'Closing date',
    type: 'date',
    admin: {
      date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
      description:
        'Optional. The opening disappears from the site after this day (India time). Leave empty to keep it up until you unpublish it.',
    },
  },
]

/** ADR-0035, following ADR-0032: drafts and versions, newest first, no web address (Q43 open). */
export const JobOpenings: CollectionConfig = {
  slug: 'job-openings',
  labels: { singular: 'Job opening', plural: 'Job openings' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'team', 'jobType', 'closingDate', '_status'],
  },
  access: { ...jobOpeningsAccess },
  defaultSort: '-createdAt', // REQ-020
  versions: { drafts: true }, // REQ-015
  fields: [...jobOpeningFields],
}
