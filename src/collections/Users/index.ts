import type { CollectionConfig, Field } from 'payload'

import { ROLES, adminOnly, adminOnlyField, adminOrSelf, signedIn } from '@/access'

import { firstUserIsAdmin, keepLastAdmin, keepLastAdminOnDelete } from './hooks'

/**
 * Every operation declared explicitly, so Payload's defaults never apply (ADR-0019).
 * Exported for the REQ-004 test.
 */
export const usersAccess = {
  admin: signedIn, // both roles may use the admin panel
  create: adminOnly, // REQ-008 (the first user is created by Payload with access bypassed)
  read: adminOrSelf, // REQ-008
  update: adminOrSelf, // REQ-008
  delete: adminOnly, // REQ-008
  unlock: adminOnly, // REQ-008: unlocking a locked-out account is user management
} satisfies CollectionConfig['access']

/** Fields we declare (Payload adds its own auth fields on top). Exported for the REQ-004 test. */
export const userFields: Field[] = [
  {
    name: 'name',
    type: 'text',
  },
  {
    name: 'role', // REQ-007
    type: 'select',
    options: ROLES.map((r) => ({ label: r === 'admin' ? 'Admin' : 'Editor', value: r })),
    required: true,
    defaultValue: 'editor', // REQ-010
    saveToJWT: true,
    access: {
      create: adminOnlyField, // REQ-009
      update: adminOnlyField, // REQ-009
    },
    admin: {
      description: 'Admins manage users and settings. Editors manage content.',
    },
  },
]

/** ADR-0019. Rules come from src/access (ADR-0006). */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Staff account', plural: 'Staff accounts' }, // REQ-115
  admin: {
    group: false, // REQ-115: under Settings, drawn by SettingsNav
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role'],
  },
  auth: true,
  access: { ...usersAccess },
  hooks: {
    beforeChange: [firstUserIsAdmin, keepLastAdmin], // REQ-010, REQ-011
    beforeDelete: [keepLastAdminOnDelete], // REQ-011
  },
  fields: [...userFields],
}
