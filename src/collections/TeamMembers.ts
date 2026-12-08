import type { CollectionConfig, Field } from 'payload'

import { publishedOrSignedIn, signedIn } from '@/access'

/**
 * ADR-0033. Admins and editors manage team members; the public sees only published ones.
 * Every operation declared explicitly. Exported for the REQ-004 test.
 */
export const teamMembersAccess = {
  read: publishedOrSignedIn, // REQ-014
  create: signedIn, // REQ-017
  update: signedIn, // REQ-017 (also guards drag-to-reorder, REQ-016)
  delete: signedIn, // REQ-017
  readVersions: signedIn, // REQ-015
} satisfies CollectionConfig['access']

export const TEAMS = ['kitchen', 'service', 'management'] as const

/** Shared with job openings (ADR-0035 Q42). */
export const TEAM_OPTIONS = [
  { label: 'Kitchen', value: 'kitchen' },
  { label: 'Service', value: 'service' },
  { label: 'Management', value: 'management' },
] as const satisfies { label: string; value: (typeof TEAMS)[number] }[]

/** REQ-017. Exported for the REQ-004 test. */
export const teamMemberFields: Field[] = [
  { name: 'name', type: 'text', required: true },
  {
    name: 'role',
    type: 'text',
    required: true,
    admin: { description: 'For example: Head Chef' },
  },
  { name: 'photo', type: 'upload', relationTo: 'media', required: true },
  {
    name: 'bio',
    label: 'Short bio',
    type: 'textarea',
    maxLength: 500,
    admin: { description: 'A few sentences. Optional.' },
  },
  {
    name: 'team',
    type: 'select',
    required: true,
    options: [...TEAM_OPTIONS],
  },
  {
    name: 'featured',
    type: 'checkbox',
    defaultValue: false,
    admin: { description: 'Show in the home page "Behind the Team" spotlight.' },
  },
]

/** ADR-0033, following ADR-0032: drafts and versions, drag-to-reorder, no web address. */
export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'role', 'team', 'featured', '_status'],
  },
  access: { ...teamMembersAccess },
  versions: { drafts: true }, // REQ-015 (keeps the last 100 versions per member)
  orderable: true, // REQ-016
  fields: [...teamMemberFields],
}
