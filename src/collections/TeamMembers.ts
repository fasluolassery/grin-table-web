import type { CollectionAfterDeleteHook, CollectionConfig, Field } from 'payload'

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
    type: 'relationship',
    relationTo: 'teams', // ADR-0042
    required: true,
    validate: existsIn('teams', 'Teams'),
  },
  {
    name: 'featured',
    type: 'checkbox',
    defaultValue: false,
    admin: { description: 'Show in the home page "Behind the Team" spotlight.' },
  },
]

/** ADR-0033, following ADR-0032: drafts and versions, drag-to-reorder, no web address. */
/**
 * REQ-057 (ADR-0047 Q95a): posts written by a deleted team member stay, without an author.
 * Edits the stored copies directly, so live posts and their newest drafts both change
 * without publishing anything or adding versions.
 */
export const clearAsPostAuthor: CollectionAfterDeleteHook = async ({ id, req }) => {
  const collection = 'posts'
  const live = await req.payload.db.find<{ id: number | string }>({
    collection,
    where: { author: { equals: id } },
    limit: 0,
    pagination: false,
    req,
  })
  for (const doc of live.docs) {
    await req.payload.db.updateOne({ collection, id: doc.id, data: { author: null }, req })
  }
  const latest = await req.payload.db.findVersions<{ author?: unknown }>({
    collection,
    where: { and: [{ latest: { equals: true } }, { 'version.author': { equals: id } }] },
    limit: 0,
    pagination: false,
    req,
  })
  for (const v of latest.docs) {
    await req.payload.db.updateVersion({
      collection,
      id: v.id,
      versionData: { ...v, version: { ...v.version, author: null } },
      req,
    })
  }
}

export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'role', 'team', 'featured', '_status'],
  },
  access: { ...teamMembersAccess },
  versions: { drafts: true }, // REQ-015 (keeps the last 100 versions per member)
  orderable: true, // REQ-016
  hooks: { afterDelete: [clearAsPostAuthor] }, // REQ-057
  fields: [...teamMemberFields],
}
