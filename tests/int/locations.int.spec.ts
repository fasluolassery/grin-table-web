/**
 * Locations and site details (ADR-0040): REQ-030 to REQ-034, and REQ-003 as clarified.
 * Calls use overrideAccess: false with a real user (or none, for the public),
 * so the access rules in src/access are exercised.
 */
import config from '@/payload.config'
import type { Location, User } from '@/payload-types'
import {
  COMPANY_NAME,
  HOURS,
  RESTAURANT_NAME,
  INSTAGRAM,
  PERINTHALMANNA,
  seedSiteDetails,
} from '@/seed/siteDetails'
import {
  createLocalReq,
  getPayload,
  type Payload,
  type RequiredDataFromCollectionSlug,
} from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { type ListIds, resetLists } from './lists.helper'

let payload: Payload
let n = 0
let admin: User
let editor: User
let lists: ListIds

const social = (name: string, url: string) => ({ platform: lists['social-platforms'][name], url })
const branch = (name: string, url: string) => ({
  platform: lists['branch-link-platforms'][name],
  url,
})
const names = (rows?: { platform: unknown }[] | null) =>
  (rows ?? []).map((r) => (r.platform as { name: string }).name)

const password = 'test-password-123'

const newUser = (data: { role?: User['role'] }) =>
  payload.create({
    collection: 'users',
    data: {
      email: `locations${++n}@test.local`,
      password,
      ...data,
    } as RequiredDataFromCollectionSlug<'users'>,
    overrideAccess: true,
  })

const open = (data: Partial<Location> = {}) =>
  ({
    name: `Branch ${++n}`,
    status: 'open',
    address: { street: 'Main Road', town: 'Some Town', state: 'Kerala', pinCode: '679322' },
    mapUrl: 'https://maps.app.goo.gl/example',
    latitude: 10.98,
    longitude: 76.22,
    phones: ['+91 95264 48899'],
    ...data,
  }) as RequiredDataFromCollectionSlug<'locations'>

const create = (user: User | null, data: Record<string, unknown>) =>
  payload.create({
    collection: 'locations',
    data: data as RequiredDataFromCollectionSlug<'locations'>,
    overrideAccess: false,
    user,
  })

const refused = async (cases: Record<string, Record<string, unknown>>) => {
  for (const [label, data] of Object.entries(cases)) {
    await expect(create(editor, data), label).rejects.toThrow()
  }
}

const without = (data: Record<string, unknown>, key: string) => {
  const copy = { ...data }
  delete copy[key]
  return copy
}

/** Calls the real POST /api/reorder endpoint that Payload adds for orderable collections. */
const reorder = async (user: User | null, move: string, before: string) => {
  const endpoint = payload.config.endpoints.find(
    (e) => e.path === '/reorder' && e.method === 'post',
  )
  if (!endpoint) throw new Error('reorder endpoint missing')
  const target = (await payload.findByID({ collection: 'locations', id: before })) as {
    _order: string
  }
  const req = await createLocalReq(user ? { user: { ...user, collection: 'users' } } : {}, payload)
  req.json = async () => ({
    collectionSlug: 'locations',
    docsToMove: [move],
    newKeyWillBe: 'less',
    orderableFieldName: '_order',
    target: { id: before, key: target._order },
  })
  try {
    return await endpoint.handler(req)
  } catch (error) {
    return error as Error
  }
}

const publicLocations = () =>
  payload.find({ collection: 'locations', overrideAccess: false, sort: '_order' })

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  for (const collection of ['locations', 'users'] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  lists = await resetLists(payload)
  await payload.db.deleteVersions({ collection: 'locations', where: {} })
  await payload.updateGlobal({
    slug: 'site-details',
    data: { socialLinks: [], companyName: null, restaurantName: null },
  })
  admin = await newUser({ role: 'admin' })
  editor = await newUser({ role: 'editor' })
})

describe('REQ-030: locations', () => {
  it('REQ-030: an editor can add an open location with every field', async () => {
    const l = await create(
      editor,
      open({
        email: 'hello@example.com',
        whatsapp: '+91 95264 48899',
        hours: [{ days: ['mon', 'tue'], opens: '07:00', closes: '00:00' }],
        hoursNote: 'Hours may vary on holidays.',
        links: [branch('Zomato', 'https://www.zomato.com/example')],
      }),
    )
    expect(l).toMatchObject({
      status: 'open',
      email: 'hello@example.com',
      whatsapp: '+91 95264 48899',
      hoursNote: 'Hours may vary on holidays.',
    })
    expect(l.hours?.[0]).toMatchObject({ days: ['mon', 'tue'], opens: '07:00', closes: '00:00' })
    expect(names(l.links)).toEqual(['Zomato'])
  })

  it('REQ-030: an open location needs address, map link, coordinates and a phone', async () => {
    const base = open() as Record<string, unknown>
    await refused({
      'no address': without(base, 'address'),
      'no map link': without(base, 'mapUrl'),
      'no latitude': without(base, 'latitude'),
      'no longitude': without(base, 'longitude'),
      'no phones': without(base, 'phones'),
      'empty phones': { ...base, phones: [] },
    })
  })

  it('REQ-030: a coming-soon location needs only its name', async () => {
    const l = await create(editor, { name: 'Kochi', status: 'coming-soon' })
    expect(l).toMatchObject({ name: 'Kochi', status: 'coming-soon' })
  })

  it('REQ-030: switching to Open requires the details', async () => {
    const l = await create(editor, { name: 'Kochi', status: 'coming-soon' })
    await expect(
      payload.update({
        collection: 'locations',
        id: l.id,
        data: { status: 'open' },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow()
    const updated = await payload.update({
      collection: 'locations',
      id: l.id,
      data: open({ name: 'Kochi' }),
      overrideAccess: false,
      user: editor,
    })
    expect(updated.status).toBe('open')
  })

  it('REQ-030: an open location can be edited without resending every field', async () => {
    const l = await create(editor, open())
    const updated = await payload.update({
      collection: 'locations',
      id: l.id,
      data: { hoursNote: 'Closed on Onam.' },
      overrideAccess: false,
      user: editor,
    })
    expect(updated.hoursNote).toBe('Closed on Onam.')
  })

  it('REQ-030: name and status are required, and names are unique', async () => {
    await refused({
      'no name': without(open() as Record<string, unknown>, 'name'),
      'unknown status': { ...open(), status: 'closed' },
    })
    await create(editor, { name: 'Kochi', status: 'coming-soon' })
    await expect(create(editor, { name: 'Kochi', status: 'coming-soon' })).rejects.toThrow()
  })

  it('REQ-030: phones, WhatsApp, map and links must be well formed', async () => {
    await refused({
      'phone letters': open({ phones: ['call us'] }),
      'whatsapp letters': open({ whatsapp: 'whatsapp me' }),
      'map not a link': open({ mapUrl: 'Central Plaza' }),
      'latitude out of range': open({ latitude: 91 }),
      'longitude out of range': open({ longitude: -181 }),
      'link not a link': open({ links: [branch('Zomato', 'zomato page')] }),
      'unknown link platform': open({
        // a social platform is not a branch link platform
        links: [{ platform: lists['social-platforms'].Instagram, url: 'https://instagram.com/x' }],
      }),
      'bad email': open({ email: 'not-an-email' }),
    })
  })

  it('REQ-030: admins and editors can edit and delete; the public cannot add', async () => {
    const l = await create(admin, open())
    await payload.update({
      collection: 'locations',
      id: l.id,
      data: { name: 'Renamed' },
      overrideAccess: false,
      user: editor,
    })
    await payload.delete({ collection: 'locations', id: l.id, overrideAccess: false, user: editor })
    await expect(create(null, open())).rejects.toThrow()
  })

  it('REQ-030: locations can be dragged into order; the first is the main branch', async () => {
    const a = await create(editor, open({ name: 'A' }))
    const b = await create(editor, { name: 'B', status: 'coming-soon' })
    expect((await publicLocations()).docs.map((d) => d.name)).toEqual(['A', 'B'])
    const res = await reorder(editor, String(b.id), String(a.id))
    expect(res instanceof Response && res.status).toBe(200)
    expect((await publicLocations()).docs.map((d) => d.name)).toEqual(['B', 'A'])
  })
})

describe('REQ-031: structured opening hours', () => {
  it('REQ-031: each row needs days, an opening time and a closing time', async () => {
    await refused({
      'no days': open({ hours: [{ days: [], opens: '07:00', closes: '23:00' }] as never }),
      'no opens': open({ hours: [{ days: ['mon'], closes: '23:00' }] as never }),
      'no closes': open({ hours: [{ days: ['mon'], opens: '07:00' }] as never }),
      'unknown day': open({
        hours: [{ days: ['funday'], opens: '07:00', closes: '23:00' }] as never,
      }),
    })
  })

  it('REQ-031: times are 24-hour HH:MM', async () => {
    for (const bad of ['7 AM', '7:00', '24:00', '12:60', 'noon']) {
      await expect(
        create(editor, open({ hours: [{ days: ['mon'], opens: bad, closes: '23:00' }] })),
        bad,
      ).rejects.toThrow()
    }
    const l = await create(
      editor,
      open({
        hours: [
          {
            days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
            opens: '07:00',
            closes: '00:00',
          },
        ],
      }),
    )
    expect(l.hours?.[0].closes).toBe('00:00')
  })

  it('REQ-031: hours are optional, so an open location can wait for confirmed hours', async () => {
    const l = await create(editor, open())
    expect(l.hours ?? []).toEqual([])
  })
})

describe('REQ-032: no drafts, but a version history', () => {
  it('REQ-032: a saved change is live for the public at once', async () => {
    const l = await create(editor, open({ hoursNote: 'First' }))
    await payload.update({
      collection: 'locations',
      id: l.id,
      data: { hoursNote: 'Second' },
      overrideAccess: false,
      user: editor,
    })
    expect((await publicLocations()).docs[0].hoursNote).toBe('Second')
  })

  it('REQ-032: editors can see the history and restore an earlier version', async () => {
    const l = await create(editor, open({ hoursNote: 'First' }))
    await payload.update({
      collection: 'locations',
      id: l.id,
      data: { hoursNote: 'Second' },
      overrideAccess: false,
      user: editor,
    })
    const versions = await payload.findVersions({
      collection: 'locations',
      where: { parent: { equals: l.id } },
      overrideAccess: false,
      user: editor,
    })
    const first = versions.docs.find((v) => v.version.hoursNote === 'First')
    expect(first).toBeDefined()
    await payload.restoreVersion({
      collection: 'locations',
      id: String(first!.id),
      overrideAccess: false,
      user: editor,
    })
    expect((await publicLocations()).docs[0].hoursNote).toBe('First')
  })

  it('REQ-032: the public cannot read either history', async () => {
    await create(editor, open())
    await payload.updateGlobal({
      slug: 'site-details',
      data: { socialLinks: [social('Instagram', INSTAGRAM.url)] },
      overrideAccess: false,
      user: editor,
    })
    await expect(
      payload.findVersions({ collection: 'locations', overrideAccess: false }),
    ).rejects.toThrow()
    await expect(
      payload.findGlobalVersions({ slug: 'site-details', overrideAccess: false }),
    ).rejects.toThrow()
  })
})

describe('REQ-033: site details (brand-wide social links)', () => {
  it('REQ-033: an editor can set the social links; the public can read them', async () => {
    await payload.updateGlobal({
      slug: 'site-details',
      data: {
        socialLinks: [
          social('Instagram', INSTAGRAM.url),
          social('YouTube', 'https://www.youtube.com/@example'),
        ],
      },
      overrideAccess: false,
      user: editor,
    })
    const seen = await payload.findGlobal({ slug: 'site-details', overrideAccess: false })
    expect(names(seen.socialLinks)).toEqual(['Instagram', 'YouTube'])
  })

  it('REQ-033: the public cannot change them, and links must be well formed', async () => {
    await expect(
      payload.updateGlobal({
        slug: 'site-details',
        data: { socialLinks: [social('Instagram', INSTAGRAM.url)] },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
    for (const bad of [
      social('Instagram', 'grintable_restaurant'),
      // a branch link platform is not a social platform
      branch('Zomato', 'https://www.zomato.com/x'),
      { platform: '000000000000000000000000', url: 'https://example.com' },
    ]) {
      await expect(
        payload.updateGlobal({
          slug: 'site-details',
          data: { socialLinks: [bad as never] },
          overrideAccess: false,
          user: editor,
        }),
        bad.url,
      ).rejects.toThrow()
    }
  })
})

describe('REQ-034: filling in the confirmed details', () => {
  it('REQ-034: fills Perinthalmanna (with v14 hours) and Instagram into empty data', async () => {
    expect(await seedSiteDetails(payload)).toEqual({
      location: 'added',
      socialLinks: 'added',
      companyName: 'added',
      restaurantName: 'added',
      hours: 'added',
    })
    expect((await payload.findGlobal({ slug: 'site-details' })).restaurantName).toBe(
      RESTAURANT_NAME,
    )
    const [l] = (await publicLocations()).docs
    expect(l).toMatchObject({
      name: 'Perinthalmanna',
      status: 'open',
      latitude: PERINTHALMANNA.latitude,
      longitude: PERINTHALMANNA.longitude,
      phones: [...PERINTHALMANNA.phones],
    })
    expect(l.hours?.map(({ days, opens, closes }) => ({ days, opens, closes }))).toEqual(
      HOURS.map((h) => ({ ...h, days: [...h.days] })),
    )
    const details = await payload.findGlobal({ slug: 'site-details' })
    expect(details.socialLinks?.map((s) => s.url)).toEqual([INSTAGRAM.url])
    expect(names(details.socialLinks)).toEqual(['Instagram'])
    expect(names(l.links)).toEqual(['Zomato'])
    expect(details.companyName).toBe(COMPANY_NAME) // REQ-050
  })

  it('REQ-034: never overwrites what an editor changed', async () => {
    await seedSiteDetails(payload)
    const [l] = (await publicLocations()).docs
    await payload.update({ collection: 'locations', id: l.id, data: { name: 'Perinthalmanna HQ' } })
    await payload.updateGlobal({
      slug: 'site-details',
      data: {
        socialLinks: [social('Facebook', 'https://facebook.com/x')],
        companyName: 'Castle Group',
      },
    })
    expect(await seedSiteDetails(payload)).toEqual({
      location: 'skipped',
      socialLinks: 'skipped',
      companyName: 'skipped',
      restaurantName: 'skipped',
      hours: 'skipped',
    })
    expect((await publicLocations()).docs.map((d) => d.name)).toEqual(['Perinthalmanna HQ'])
    const details = await payload.findGlobal({ slug: 'site-details' })
    expect(names(details.socialLinks)).toEqual(['Facebook'])
    expect(details.companyName).toBe('Castle Group')
  })
})

describe('REQ-034: hours on an existing location', () => {
  it('REQ-034: fills empty hours on an existing Perinthalmanna, and leaves edited hours alone', async () => {
    await payload.create({
      collection: 'locations',
      data: { ...PERINTHALMANNA, phones: [...PERINTHALMANNA.phones], links: [] },
    })
    expect((await seedSiteDetails(payload)).hours).toBe('added')
    const [l] = (await publicLocations()).docs
    await payload.update({
      collection: 'locations',
      id: l.id,
      data: { hours: [{ days: ['mon'], opens: '09:00', closes: '17:00' }] },
    })
    expect((await seedSiteDetails(payload)).hours).toBe('skipped')
    const [again] = (await publicLocations()).docs
    expect(again.hours?.map((h) => h.opens)).toEqual(['09:00'])
  })
})

describe('REQ-050: the company name for the footer', () => {
  it('REQ-050: an editor sets it; the public reads it but cannot change it', async () => {
    await payload.updateGlobal({
      slug: 'site-details',
      data: { companyName: 'Castle Restaurants' },
      overrideAccess: false,
      user: editor,
    })
    const seen = await payload.findGlobal({ slug: 'site-details', overrideAccess: false })
    expect(seen.companyName).toBe('Castle Restaurants')
    await expect(
      payload.updateGlobal({
        slug: 'site-details',
        data: { companyName: 'X' },
        overrideAccess: false,
        user: null,
      }),
    ).rejects.toThrow()
  })

  it('REQ-050: it is optional and at most 60 characters', async () => {
    await payload.updateGlobal({ slug: 'site-details', data: { companyName: null } })
    await expect(
      payload.updateGlobal({ slug: 'site-details', data: { companyName: 'x'.repeat(61) } }),
    ).rejects.toThrow()
  })
})
