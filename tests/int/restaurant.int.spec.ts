/**
 * The one restaurant and site details (ADR-0040, ADR-0062): REQ-031 to REQ-034, REQ-050, REQ-111.
 * Calls use overrideAccess: false with a real user (or none, for the public),
 * so the access rules in src/access are exercised.
 */
import { existsSync, readFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import config from '@/payload.config'
import type { SiteDetail, User } from '@/payload-types'
import {
  COMPANY_NAME,
  HOURS,
  RESTAURANT_NAME,
  INSTAGRAM,
  PERINTHALMANNA,
  seedSiteDetails,
} from '@/seed/siteDetails'
import { moveToOneRestaurant } from '@/seed/oneRestaurant'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { type ListIds, resetLists } from './lists.helper'

let payload: Payload
let n = 0
let editor: User
let lists: ListIds

const social = (name: string, url: string) => ({ platform: lists['social-platforms'][name], url })
const listing = (name: string, url: string) => ({
  platform: lists['branch-link-platforms'][name],
  url,
})
const names = (rows?: { platform: unknown }[] | null) =>
  (rows ?? []).map((r) => (r.platform as { name: string }).name)

const RESTAURANT = {
  address: { street: 'Main Road', town: 'Some Town', state: 'Kerala', pinCode: '679322' },
  mapUrl: 'https://maps.app.goo.gl/example',
  latitude: 10.98,
  longitude: 76.22,
  phones: ['+91 95264 48899'],
}

/** The restaurant's fields, all empty. */
const EMPTY = {
  address: { street: null, town: null, state: null, pinCode: null },
  mapUrl: null,
  latitude: null,
  longitude: null,
  phones: [],
  email: null,
  whatsapp: null,
  hours: [],
  hoursNote: null,
  links: [],
  socialLinks: [],
  companyName: null,
  restaurantName: null,
}

const save = (user: User | null, data: Partial<SiteDetail> | Record<string, unknown>) =>
  payload.updateGlobal({
    slug: 'site-details',
    data: data as Partial<SiteDetail>,
    overrideAccess: false,
    user,
  })
const publicDetails = () => payload.findGlobal({ slug: 'site-details', overrideAccess: false })

const mongo = () =>
  (
    payload.db as unknown as {
      connection: {
        db: {
          collection: (n: string) => {
            insertMany: (d: object[]) => Promise<unknown>
            drop: () => Promise<unknown>
          }
          listCollections: () => { toArray: () => Promise<{ name: string }[]> }
        }
      }
    }
  ).connection.db
const tables = async () => (await mongo().listCollections().toArray()).map((c) => c.name)

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  await payload.db.deleteMany({ collection: 'users', where: {} })
  for (const t of ['locations', '_locations_versions'])
    if ((await tables()).includes(t)) await mongo().collection(t).drop()
  lists = await resetLists(payload)
  await payload.updateGlobal({ slug: 'site-details', data: EMPTY as never })
  editor = (await payload.create({
    collection: 'users',
    data: {
      email: `restaurant${++n}@test.local`,
      password: 'test-password-123',
      role: 'editor',
    } as RequiredDataFromCollectionSlug<'users'>,
    overrideAccess: true,
  })) as User
})

describe('REQ-111: one restaurant, in Site details (Q256a)', () => {
  it('REQ-111: an editor sets every detail; the public reads them but cannot change them', async () => {
    await save(editor, {
      ...RESTAURANT,
      email: 'hello@example.com',
      whatsapp: '+91 95264 48899',
      hoursNote: 'Hours may vary on holidays.',
      links: [listing('Zomato', 'https://www.zomato.com/x')],
    })
    const seen = await publicDetails()
    expect(seen).toMatchObject({ ...RESTAURANT, email: 'hello@example.com' })
    expect(names(seen.links)).toEqual(['Zomato'])
    await expect(save(null, { hoursNote: 'x' })).rejects.toThrow()
  })

  it('REQ-111: every detail is optional, so the brand can be set up first', async () => {
    await save(editor, { companyName: 'Castle Restaurants' })
    expect((await publicDetails()).address?.street ?? null).toBeNull()
  })

  it('REQ-111: phones, WhatsApp, map link, PIN code and listing links must be well formed', async () => {
    const bad: Record<string, Record<string, unknown>> = {
      phone: { phones: ['call us'] },
      whatsapp: { whatsapp: 'abc' },
      map: { mapUrl: 'maps.google.com' },
      pin: { address: { ...RESTAURANT.address, pinCode: '12345' } },
      'pin starting 0': { address: { ...RESTAURANT.address, pinCode: '012345' } },
      'listing url': { links: [listing('Zomato', 'zomato.com/x')] },
      'social platform as listing': { links: [social('Instagram', 'https://x.com')] },
      latitude: { latitude: 91 },
    }
    for (const [label, data] of Object.entries(bad))
      await expect(save(editor, data), label).rejects.toThrow()
  })

  it('REQ-111: there is no Locations list any more', () => {
    expect(payload.config.collections.map((c) => c.slug)).not.toContain('locations')
  })
})

describe('REQ-031: structured opening hours', () => {
  it('REQ-031: each row needs days, an opening time and a closing time', async () => {
    const rows = {
      'no days': [{ days: [], opens: '07:00', closes: '23:00' }],
      'no opens': [{ days: ['mon'], closes: '23:00' }],
      'no closes': [{ days: ['mon'], opens: '07:00' }],
      'unknown day': [{ days: ['funday'], opens: '07:00', closes: '23:00' }],
    }
    for (const [label, hours] of Object.entries(rows))
      await expect(save(editor, { hours }), label).rejects.toThrow()
  })

  it('REQ-031: times are 24-hour HH:MM; 00:00 is midnight', async () => {
    for (const bad of ['7 AM', '7:00', '24:00', '12:60', 'noon'])
      await expect(
        save(editor, { hours: [{ days: ['mon'], opens: bad, closes: '23:00' }] }),
        bad,
      ).rejects.toThrow()
    await save(editor, {
      hours: [
        {
          days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
          opens: '07:00',
          closes: '00:00',
        },
      ],
    })
    expect((await publicDetails()).hours?.[0].closes).toBe('00:00')
  })
})

describe('REQ-032: no drafts, but a version history', () => {
  it('REQ-032: a saved change is live for the public at once', async () => {
    await save(editor, { hoursNote: 'First' })
    await save(editor, { hoursNote: 'Second' })
    expect((await publicDetails()).hoursNote).toBe('Second')
  })

  it('REQ-032: editors can see the history and restore an earlier version', async () => {
    await save(editor, { hoursNote: 'First' })
    await save(editor, { hoursNote: 'Second' })
    const versions = await payload.findGlobalVersions({
      slug: 'site-details',
      overrideAccess: false,
      user: editor,
    })
    const first = versions.docs.find((v) => v.version.hoursNote === 'First')
    expect(first).toBeDefined()
    await payload.restoreGlobalVersion({
      slug: 'site-details',
      id: String(first!.id),
      overrideAccess: false,
      user: editor,
    })
    expect((await publicDetails()).hoursNote).toBe('First')
  })

  it('REQ-032: the public cannot read the history', async () => {
    await save(editor, { hoursNote: 'First' })
    await expect(
      payload.findGlobalVersions({ slug: 'site-details', overrideAccess: false }),
    ).rejects.toThrow()
  })
})

describe('REQ-033: site details (brand-wide social links)', () => {
  it('REQ-033: an editor can set the social links; the public can read them', async () => {
    await save(editor, {
      socialLinks: [
        social('Instagram', INSTAGRAM.url),
        social('YouTube', 'https://www.youtube.com/@example'),
      ],
    })
    expect(names((await publicDetails()).socialLinks)).toEqual(['Instagram', 'YouTube'])
  })

  it('REQ-033: the public cannot change them, and links must be well formed', async () => {
    await expect(
      save(null, { socialLinks: [social('Instagram', INSTAGRAM.url)] }),
    ).rejects.toThrow()
    for (const bad of [
      social('Instagram', 'grintable_restaurant'),
      listing('Zomato', 'https://www.zomato.com/x'), // a listing platform is not a social one
      { platform: '000000000000000000000000', url: 'https://example.com' },
    ])
      await expect(save(editor, { socialLinks: [bad] }), bad.url).rejects.toThrow()
  })
})

describe('REQ-034: filling in the confirmed details', () => {
  it('REQ-034: fills Perinthalmanna (with v14 hours), Instagram and the names into empty data', async () => {
    expect(await seedSiteDetails(payload)).toEqual({
      restaurant: 'added',
      socialLinks: 'added',
      companyName: 'added',
      restaurantName: 'added',
      hours: 'added',
    })
    const d = await payload.findGlobal({ slug: 'site-details' })
    expect(d).toMatchObject({
      address: PERINTHALMANNA.address,
      latitude: PERINTHALMANNA.latitude,
      longitude: PERINTHALMANNA.longitude,
      phones: [...PERINTHALMANNA.phones],
      restaurantName: RESTAURANT_NAME,
      companyName: COMPANY_NAME, // REQ-050
    })
    expect(d.hours?.map(({ days, opens, closes }) => ({ days, opens, closes }))).toEqual(
      HOURS.map((h) => ({ ...h, days: [...h.days] })),
    )
    expect(names(d.socialLinks)).toEqual(['Instagram'])
    expect(names(d.links)).toEqual(['Zomato'])
  })

  it('REQ-034: never overwrites what an editor changed', async () => {
    await seedSiteDetails(payload)
    await payload.updateGlobal({
      slug: 'site-details',
      data: {
        address: { ...PERINTHALMANNA.address, street: 'New Road' },
        hours: [{ days: ['mon'], opens: '09:00', closes: '17:00' }],
        socialLinks: [social('Facebook', 'https://facebook.com/x')],
        companyName: 'Castle Group',
      },
    })
    expect(await seedSiteDetails(payload)).toEqual({
      restaurant: 'skipped',
      socialLinks: 'skipped',
      companyName: 'skipped',
      restaurantName: 'skipped',
      hours: 'skipped',
    })
    const d = await payload.findGlobal({ slug: 'site-details' })
    expect(d.address?.street).toBe('New Road')
    expect(d.hours?.map((h) => h.opens)).toEqual(['09:00'])
    expect(names(d.socialLinks)).toEqual(['Facebook'])
    expect(d.companyName).toBe('Castle Group')
  })
})

describe('REQ-111: the one-off move from Locations (Q256a)', () => {
  const zomato = () => lists['branch-link-platforms'].Zomato
  const oldRecords = () => [
    { _order: 'a0', name: 'Kozhikode', status: 'coming-soon' },
    {
      _order: 'a1',
      name: 'Perinthalmanna',
      status: 'open',
      address: { ...PERINTHALMANNA.address },
      mapUrl: PERINTHALMANNA.mapUrl,
      latitude: PERINTHALMANNA.latitude,
      longitude: PERINTHALMANNA.longitude,
      phones: [...PERINTHALMANNA.phones],
      hours: [{ id: 'x1', days: ['mon'], opens: '11:30', closes: '00:00' }],
      links: [{ id: 'x2', platform: zomato(), url: 'https://www.zomato.com/x' }],
    },
  ]

  it('REQ-111: moves the first open location into Site details, keeps a backup, then removes the old records', async () => {
    await mongo().collection('locations').insertMany(oldRecords())
    await mongo()
      .collection('_locations_versions')
      .insertMany([{ parent: 'x', version: {} }])
    const dir = mkdtempSync(path.join(tmpdir(), 'one-restaurant-'))
    const r = await moveToOneRestaurant(payload, dir)
    expect(r.moved).toBe('Perinthalmanna')
    expect(r.removed).toEqual(['locations', '_locations_versions'])
    const d = await payload.findGlobal({ slug: 'site-details' })
    expect(d).toMatchObject({ address: PERINTHALMANNA.address, phones: [...PERINTHALMANNA.phones] })
    expect(d.hours?.map((h) => h.opens)).toEqual(['11:30'])
    expect(names(d.links)).toEqual(['Zomato'])
    expect(existsSync(r.backup!)).toBe(true)
    const backup = JSON.parse(readFileSync(r.backup!, 'utf8'))
    expect(backup.locations.map((l: { name: string }) => l.name)).toEqual([
      'Kozhikode',
      'Perinthalmanna',
    ])
    expect(await tables()).not.toContain('locations')
  })

  it('REQ-111: run again, it does nothing', async () => {
    await mongo().collection('locations').insertMany(oldRecords())
    await moveToOneRestaurant(payload, mkdtempSync(path.join(tmpdir(), 'one-restaurant-')))
    expect(await moveToOneRestaurant(payload)).toEqual({ moved: null, backup: null, removed: [] })
  })

  it('REQ-111: details already in Site details are kept; the old records still go, after a backup', async () => {
    await save(editor, {
      address: { street: 'Edited Road', town: 'T', state: 'S', pinCode: '679322' },
    })
    await mongo().collection('locations').insertMany(oldRecords())
    const r = await moveToOneRestaurant(
      payload,
      mkdtempSync(path.join(tmpdir(), 'one-restaurant-')),
    )
    expect(r.moved).toBeNull()
    expect(r.removed).toEqual(['locations'])
    expect((await publicDetails()).address?.street).toBe('Edited Road')
  })

  it('REQ-111: with nothing to move and no address, nothing is removed', async () => {
    await mongo()
      .collection('locations')
      .insertMany([{ _order: 'a0', name: 'X', status: 'coming-soon' }])
    const r = await moveToOneRestaurant(
      payload,
      mkdtempSync(path.join(tmpdir(), 'one-restaurant-')),
    )
    expect(r.removed).toEqual([])
    expect(await tables()).toContain('locations')
  })
})

describe('REQ-050: the company name for the footer', () => {
  it('REQ-050: an editor sets it; the public reads it but cannot change it', async () => {
    await save(editor, { companyName: 'Castle Restaurants' })
    expect((await publicDetails()).companyName).toBe('Castle Restaurants')
    await expect(save(null, { companyName: 'X' })).rejects.toThrow()
  })

  it('REQ-050: it is optional and at most 60 characters', async () => {
    await expect(
      payload.updateGlobal({ slug: 'site-details', data: { companyName: 'x'.repeat(61) } }),
    ).rejects.toThrow()
  })
})
