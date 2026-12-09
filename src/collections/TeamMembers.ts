import type { CollectionConfig, Field } from 'payload'

import { publishedOrSignedIn, signedIn } from '@/access'
import { existsIn } from '@/fields/validators'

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

/** REQ-017 (ADR-0049 Q105a: only the photo is required). Exported for the REQ-004 test. */
export const teamMemberFields: Field[] = [
  { name: 'name', type: 'text', admin: { description: 'Optional.' } },
  {
    name: 'role',
    type: 'text',
    admin: { description: 'Optional. For example: Head Chef' },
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
    type: 'relationship',
    relationTo: 'teams', // ADR-0042
    validate: existsIn('teams', 'Teams'),
    admin: { description: 'Optional.' },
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
