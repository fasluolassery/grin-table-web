/**
 * The CMS menu in three groups (ADR-0062 Q258a): REQ-115.
 */
import config from '@/payload.config'
import { LISTS } from '@/collections/Lists'
import { MENU, SETTINGS_FIRST } from '@/lib/menu'
import { EntityType, groupNavItems } from '@payloadcms/ui/shared'
import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

let payload: Payload

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

/** The groups the CMS's own menu builds, for someone allowed to read everything. */
const menuGroups = () => {
  // The CMS's own records (payload-…) are never in the menu.
  const own = (c: { slug: string }) => !c.slug.startsWith('payload-')
  const collections = payload.config.collections.filter(own)
  const globals = payload.config.globals.filter(own)
  const entities = [
    ...collections.map((entity) => ({ entity, type: EntityType.collection })),
    ...globals.map((entity) => ({ entity, type: EntityType.global })),
  ]
  const all = (items: { slug: string }[]) =>
    Object.fromEntries(items.map((i) => [i.slug, { read: true }]))
  const permissions = { collections: all(collections), globals: all(globals) }
  const i18n = { t: (key: string) => key, language: 'en' }
  const groups = (
    groupNavItems as (...args: unknown[]) => { label: string; entities: { slug: string }[] }[]
  )(entities, permissions, i18n)
  return groups.map((g) => ({
    label: g.label,
    items: g.entities.map((e) => e.slug),
  }))
}

/** The Settings group, drawn after the others by SettingsNav. */
const settingsNav = () => {
  type Entry = { path?: string; clientProps?: { first: string[]; dropdowns: string[] } }
  const after = (payload.config.admin.components.afterNavLinks ?? []) as unknown as Entry[]
  const entry = after.find((c) => c.path === '@/components/admin/SettingsNav#SettingsNav')
  return entry?.clientProps
}

describe('REQ-115: the menu has three groups (Q258a)', () => {
  it('REQ-115: Enquiries at the top, then Website: Home page, Header, Privacy page, Site details', () => {
    expect(menuGroups()).toEqual([
      { label: MENU.enquiries, items: ['enquiries'] },
      { label: MENU.website, items: ['home-page', 'header', 'privacy-page', 'site-details'] },
    ])
  })

  it('REQ-115: Settings comes last: the media library, staff accounts, then the dropdown lists', () => {
    const settings = settingsNav()
    expect(settings).toEqual({ first: [...SETTINGS_FIRST], dropdowns: LISTS.map((l) => l.slug) })
    expect(settings?.first).toEqual(['media', 'users'])
  })

  it('REQ-115: everything in the CMS is in exactly one place in the menu', () => {
    const placed = [
      ...menuGroups().flatMap((g) => g.items),
      ...settingsNav()!.first,
      ...settingsNav()!.dropdowns,
    ]
    const everything = [...payload.config.collections, ...payload.config.globals]
      .map((c) => c.slug)
      .filter((slug) => !slug.startsWith('payload-')) // the CMS's own records, never in the menu
    expect([...placed].sort()).toEqual([...everything].sort())
    expect(new Set(placed).size).toBe(placed.length)
  })

  it('REQ-115: plain names: Media library and Staff accounts', () => {
    const plural = (slug: string) =>
      payload.config.collections.find((c) => c.slug === slug)?.labels.plural
    expect(plural('media')).toBe('Media library')
    expect(plural('users')).toBe('Staff accounts')
  })
})
