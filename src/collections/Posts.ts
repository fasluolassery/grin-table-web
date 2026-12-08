import {
  BlockquoteFeature,
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnderlineFeature,
  UnorderedListFeature,
  UploadFeature,
} from '@payloadcms/richtext-lexical'
import {
  type CollectionBeforeChangeHook,
  type CollectionConfig,
  type Field,
  slugField,
} from 'payload'

import { publishedOrSignedIn, signedIn } from '@/access'
import { existsIn } from '@/fields/validators'

/**
 * ADR-0041. Admins and editors manage posts; the public sees only published ones.
 * Exported for the REQ-004 test.
 */
export const postsAccess = {
  read: publishedOrSignedIn, // REQ-014
  create: signedIn, // REQ-035
  update: signedIn, // REQ-035
  delete: signedIn, // REQ-035
  readVersions: signedIn, // REQ-015
} satisfies CollectionConfig['access']

/** REQ-040: the trimmed body editor (ADR-0041 Q73). */
export const postBodyEditor = lexicalEditor({
  features: [
    ParagraphFeature(),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
    BoldFeature(),
    ItalicFeature(),
    UnderlineFeature(),
    UnorderedListFeature(),
    OrderedListFeature(),
    LinkFeature(),
    BlockquoteFeature(),
    UploadFeature({ enabledCollections: ['media'] }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
})

/** REQ-035, REQ-036, REQ-037, REQ-041. Exported for the REQ-004 test. */
export const postFields: Field[] = [
  { name: 'title', type: 'text', required: true, maxLength: 120 },
  slugField({ useAsSlug: 'title' }), // REQ-036
  {
    name: 'coverImage',
    label: 'Cover image',
    type: 'upload',
    relationTo: 'media',
    required: true,
    filterOptions: { mimeType: { contains: 'image/' } },
  },
  {
    name: 'summary',
    type: 'textarea',
    required: true,
    maxLength: 200,
    admin: { description: 'Shown on post cards and in Google results. Up to 200 characters.' },
  },
  { name: 'body', type: 'richText', required: true, editor: postBodyEditor }, // REQ-040
  {
    name: 'category',
    type: 'relationship',
    relationTo: 'blog-categories',
    required: true,
    validate: existsIn('blog-categories', 'Blog categories'),
    admin: { position: 'sidebar' },
  },
  {
    name: 'author',
    type: 'relationship',
    relationTo: 'team-members',
    validate: existsIn('team-members', 'Team members'),
    admin: { position: 'sidebar', description: 'Optional.' },
  }, // REQ-041
  {
    name: 'publishedAt',
    label: 'Published date',
    type: 'date',
    index: true,
    admin: {
      position: 'sidebar',
      date: { pickerAppearance: 'dayAndTime' },
      description: 'Set automatically the first time the post is published. You can change it.',
    },
  }, // REQ-037
]

/** REQ-037: set the published date the first time a post is published. */
export const setPublishedAt: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (data._status === 'published' && !data.publishedAt && !originalDoc?.publishedAt) {
    data.publishedAt = new Date().toISOString()
  }
  return data
}

/** ADR-0041, following ADR-0032: drafts and versions, newest first, own web address. */
export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Post', plural: 'Posts' },
  admin: {
    useAsTitle: 'title',
    group: 'Blog',
    defaultColumns: ['title', 'category', 'publishedAt', '_status'],
  },
  access: { ...postsAccess },
  defaultSort: '-publishedAt', // REQ-035
  versions: { drafts: true }, // REQ-015
  hooks: { beforeChange: [setPublishedAt] }, // REQ-037
  fields: [...postFields],
}
