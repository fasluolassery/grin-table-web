/**
 * REQ-115 (ADR-0062 Q258a, Q261a): the CMS menu. Enquiries at the very top, the daily job, as
 * a link with no heading; the site's pages under Website; everything set up once under
 * Settings, with the dropdown lists folded away. The CMS orders its groups by where each item
 * sits in the config and always heads a group, so the top link and Settings (which must come
 * last) are drawn by components/admin/MenuNav.tsx, before and after the Website group.
 */
export const MENU = {
  website: 'Website',
  settings: 'Settings',
  dropdowns: 'Dropdown choices',
} as const

/** At the very top, with no heading (Q261a). */
export const MENU_TOP = ['enquiries'] as const

/** Under Settings, before the folded dropdown lists. */
export const SETTINGS_FIRST = ['media', 'users'] as const
