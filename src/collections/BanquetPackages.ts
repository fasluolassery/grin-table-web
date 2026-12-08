import type { CollectionConfig, Field } from 'payload'

import { publishedOrSignedIn, signedIn } from '@/access'
import { existsIn } from '@/fields/validators'
import { wholeNumber } from '@/fields/wholeNumber'

/**
 * ADR-0038. Admins and editors manage banquet packages; the public sees only published ones.
 * Exported for the REQ-004 test.
 */
export const banquetPackagesAccess = {
  read: publishedOrSignedIn, // REQ-014
  create: signedIn, // REQ-026
  update: signedIn, // REQ-026 (also guards drag-to-reorder, REQ-016)
  delete: signedIn, // REQ-026
  readVersions: signedIn, // REQ-015
} satisfies CollectionConfig['access']

/** REQ-026. No price (ADR-0038 Q54). Exported for the REQ-004 test. */
export const banquetPackageFields: Field[] = [
  {
    name: 'name',
    type: 'text',
    required: true,
    admin: { description: 'For example: Birthday celebration' },
  },
  {
    name: 'description',
    label: 'Short description',
    type: 'textarea',
    required: true,
    maxLength: 300,
  },
  {
    name: 'highlights',
    type: 'text',
    hasMany: true,
    required: true,
    minRows: 1,
    maxRows: 12,
    maxLength: 80,
    admin: { description: 'At least one. For example: Cake table setup' },
  },
  {
    name: 'availableIn',
    label: 'Available in',
    type: 'relationship',
    relationTo: 'banquet-spaces',
    hasMany: true,
    validate: existsIn('banquet-spaces', 'Banquet spaces'),
    admin: { description: 'Optional. The spaces this package can be booked in.' },
  },
  {
    name: 'minGuests',
    label: 'Minimum guests',
    type: 'number',
    min: 1,
    admin: { description: 'Optional.', step: 1 },
    validate: wholeNumber('Minimum guests'),
  },
]

/** ADR-0038, following ADR-0032: drafts and versions, drag-to-reorder, no web address (Q56 open). */
export const BanquetPackages: CollectionConfig = {
  slug: 'banquet-packages',
  labels: { singular: 'Banquet package', plural: 'Banquet packages' },
  admin: {
    useAsTitle: 'name',
    group: 'Banquet',
    defaultColumns: ['name', 'availableIn', 'minGuests', '_status'],
  },
  access: { ...banquetPackagesAccess },
  versions: { drafts: true }, // REQ-015
  orderable: true, // REQ-016
  fields: [...banquetPackageFields],
}
