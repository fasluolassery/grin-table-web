import { withPreview } from '@/lib/preview'
import type { CollectionConfig, Field } from 'payload'

import { publishedOrSignedIn, signedIn } from '@/access'
import { VIDEO_TYPES } from '@/fields/uploads'

/**
 * ADR-0052. Admins and editors manage event videos; the public sees only published ones.
 * Exported for the REQ-004 test.
 */
export const eventVideosAccess = {
  read: publishedOrSignedIn, // REQ-014
  create: signedIn, // REQ-066
  update: signedIn, // REQ-066 (also guards drag-to-reorder, REQ-016)
  delete: signedIn, // REQ-066
  readVersions: signedIn, // REQ-015
} satisfies CollectionConfig['access']

/**
 * REQ-066, REQ-067. No length field (Q115a): the site reads it from the video file.
 * Exported for the REQ-004 test.
 */
export const eventVideoFields: Field[] = [
  {
    name: 'title',
    type: 'text',
    required: true,
    maxLength: 60,
    admin: { description: 'For example: Business Conference' },
  },
  {
    name: 'video',
    type: 'upload',
    relationTo: 'media',
    required: true,
    // REQ-067: videos only. Payload applies this in the picker and when saving.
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
]

/** ADR-0052, following ADR-0032: drafts and versions, drag-to-reorder, no web address. */
export const EventVideos: CollectionConfig = {
  slug: 'event-videos',
  labels: { singular: 'Event video', plural: 'Event videos' },
  admin: {
    ...withPreview.admin, // REQ-098 (Q217a): its drafts show in the home page preview
    useAsTitle: 'title',
    group: 'Gallery',
    defaultColumns: ['poster', 'title', '_status'],
  },
  access: { ...eventVideosAccess },
  versions: { ...withPreview.versions }, // REQ-015; REQ-098 (Q216a, Q217a): drafts save themselves
  orderable: true, // REQ-016
  fields: [...eventVideoFields],
}
