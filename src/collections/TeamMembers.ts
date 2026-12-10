import { withPreview } from '@/lib/preview'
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

/**
 * REQ-017 (ADR-0060 Q157a, Q158a): a team member is a published photo in the team
 * carousel; its description in Media is read aloud. Exported for the REQ-004 test.
 */
export const teamMemberFields: Field[] = [
  { name: 'photo', type: 'upload', relationTo: 'media', required: true },
]

/** ADR-0033, following ADR-0032: drafts and versions, drag-to-reorder, no web address. */
export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  admin: {
    ...withPreview.admin, // REQ-098 (Q217a): its drafts show in the home page preview
    defaultColumns: ['photo', '_status', 'updatedAt'],
  },
  access: { ...teamMembersAccess },
  versions: { ...withPreview.versions }, // REQ-015; REQ-098 (Q216a, Q217a): drafts save themselves
  orderable: true, // REQ-016
  fields: [...teamMemberFields],
}
