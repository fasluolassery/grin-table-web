import type { CollectionConfig, Field } from 'payload'

import { anyone, signedIn } from '@/access'

/** Fields we declare. Exported for the REQ-004 test. */
export const mediaFields: Field[] = [
  {
    name: 'alt', // REQ-006
    type: 'text',
    required: true,
  },
]

/** Exported for the REQ-004 test. */
export const mediaAccess = {
  read: anyone, // REQ-013
  create: signedIn, // REQ-012
  update: signedIn, // REQ-012
  delete: signedIn, // REQ-012
} satisfies CollectionConfig['access']

/** ADR-0019. Rules come from src/access (ADR-0006). */
export const Media: CollectionConfig = {
  slug: 'media',
  access: { ...mediaAccess },
  fields: [...mediaFields],
  upload: true,
}
