/**
 * REQ-115 (ADR-0062 Q258a): the CMS menu's groups. Enquiries at the top, the daily job; the
 * site's pages under Website; everything set up once under Settings, with the dropdown lists
 * folded away. The CMS orders its groups by where each item sits in the config, so Settings,
 * which must come last, is drawn by components/admin/SettingsNav.tsx after the other groups.
 */
export const MENU = {
  enquiries: 'Enquiries',
  website: 'Website',
  settings: 'Settings',
  dropdowns: 'Dropdown choices',
} as const

/** Under Settings, before the folded dropdown lists. */
export const SETTINGS_FIRST = ['media', 'users'] as const
