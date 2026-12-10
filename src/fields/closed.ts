import type { ArrayField, Field, GroupField } from 'payload'

import type { RowKind } from '@/components/admin/RowLabel'

/**
 * REQ-092 (ADR-0061 Q164a): a group shown inside a closed, click-to-open box. Only the
 * admin layout changes; the group's name, and so the stored data, stays the same.
 */
export const closedGroup = (group: GroupField & { name: string; label: string }): Field => ({
  type: 'collapsible',
  label: group.label,
  admin: { initCollapsed: true, description: group.admin?.description },
  fields: [{ ...group, label: false, admin: { ...group.admin, description: undefined } }],
})

/** REQ-092: a list whose rows start closed, each titled with a summary of what it holds. */
export const closedRows = (kind: RowKind, fallback: string): Partial<ArrayField['admin']> => ({
  initCollapsed: true,
  components: {
    RowLabel: { path: '@/components/admin/RowLabel#RowLabel', clientProps: { kind, fallback } },
  },
})
