/**
 * Editable dropdown lists (ADR-0042): REQ-042 to REQ-045.
 * Calls use overrideAccess: false with a real user (or none, for the public),
 * so the access rules in src/access are exercised.
 */
import config from '@/payload.config'
import type { Media, User } from '@/payload-types'
import { type ListSlug, STARTING_LISTS, seedLists } from '@/seed/lists'
import sharp from 'sharp'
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
let editor: User
let lists: ListIds
let image: Media

const password = 'test-password-123'
const SLUGS = Object.keys(STARTING_LISTS) as ListSlug[]

const newUser = (data: { role?: User['role'] }) =>
  payload.create({
    collection: 'users',
    data: {
      email: `lists${++n}@test.local`,
      password,
      ...data,
    } as RequiredDataFromCollectionSlug<'users'>,
    overrideAccess: true,
  })

const upload = (data: Buffer, mimetype: string, name: string) =>
  payload.create({
    collection: 'media',
    data: { alt: name },
    file: { data, mimetype, name, size: data.length },
    overrideAccess: true,
  })

const remove = (user: User | null, collection: ListSlug, id: string) =>
  payload.delete({ collection, id, overrideAccess: false, user })

/** Calls the real POST /api/reorder endpoint that Payload adds for orderable collections. */
const reorder = async (user: User, collectionSlug: ListSlug, move: string, before: string) => {
  const endpoint = payload.config.endpoints.find(
    (e) => e.path === '/reorder' && e.method === 'post',
  )
  if (!endpoint) throw new Error('reorder endpoint missing')
  const target = (await payload.findByID({ collection: collectionSlug, id: before })) as {
    _order: string
  }
  const req = await createLocalReq({ user: { ...user, collection: 'users' } }, payload)
  req.json = async () => ({
    collectionSlug,
    docsToMove: [move],
    newKeyWillBe: 'less',
    orderableFieldName: '_order',
    target: { id: before, key: target._order },
  })
  return endpoint.handler(req)
}

const namesIn = async (collection: ListSlug) =>
  (await payload.find({ collection, sort: '_order', limit: 0, pagination: false })).docs.map(
    (d) => d.name,
  )

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  for (const collection of ['team-members', 'locations', 'media', 'users'] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  await payload.updateGlobal({ slug: 'site-details', data: { socialLinks: [] } })
  editor = await newUser({ role: 'editor' })
  lists = await resetLists(payload)
  const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#004547' } })
    .png()
    .toBuffer()
  image = await upload(png, 'image/png', `img-${++n}.png`)
})

describe('REQ-042: every data dropdown is an editable list', () => {
  it('REQ-042: an editor can add, rename and delete an item in every list', async () => {
    for (const collection of SLUGS) {
      const item = await payload.create({
        collection,
        data: { name: 'New item' },
        overrideAccess: false,
        user: editor,
      })
      await payload.update({
        collection,
        id: item.id,
        data: { name: 'Renamed item' },
        overrideAccess: false,
        user: editor,
      })
      await remove(editor, collection, String(item.id))
    }
  })

  it('REQ-042: the public can read every list but not change it', async () => {
    for (const collection of SLUGS) {
      const seen = await payload.find({ collection, overrideAccess: false })
      expect(seen.totalDocs, collection).toBe(STARTING_LISTS[collection].length)
      await expect(
        payload.create({ collection, data: { name: 'X' }, overrideAccess: false }),
        collection,
      ).rejects.toThrow()
    }
  })

  it('REQ-042: names are required and unique within a list', async () => {
    await expect(
      payload.create({
        collection: 'guest-ranges',
        data: { name: '' },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'guest-ranges',
        data: { name: '20 to 50' },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow()
    const slug = payload.collections['guest-ranges'].config.flattenedFields.find(
      (f) => f.name === 'name',
    )
    expect(slug && 'unique' in slug && slug.unique).toBe(true)
  })

  it('REQ-042: an editor can drag list items into order', async () => {
    const ranges = lists['guest-ranges']
    const res = await reorder(editor, 'guest-ranges', ranges['200 or more'], ranges['20 to 50'])
    expect(res.status).toBe(200)
    expect(await namesIn('guest-ranges')).toEqual([
      '200 or more',
      '20 to 50',
      '50 to 100',
      '100 to 200',
    ])
  })

  it('REQ-042: a renamed item shows its new name wherever it is used', async () => {
    const zomato = lists['branch-link-platforms'].Zomato
    const location = await payload.create({
      collection: 'locations',
      data: {
        name: 'Kochi',
        status: 'coming-soon',
        links: [{ platform: zomato, url: 'https://zomato.com/x' }],
      },
    })
    await payload.update({
      collection: 'branch-link-platforms',
      id: zomato,
      data: { name: 'Zomato Gold' },
      overrideAccess: false,
      user: editor,
    })
    const again = await payload.findByID({ collection: 'locations', id: location.id })
    expect((again.links?.[0]?.platform as { name: string }).name).toBe('Zomato Gold')
  })

  it('REQ-042: a field only accepts an item from its own list', async () => {
    // A Social platforms item is not a Branch link platform.
    await expect(
      payload.create({
        collection: 'locations',
        data: {
          name: 'Kochi',
          status: 'open',
          address: { street: 'Main Road', town: 'Kochi', state: 'Kerala', pinCode: '682001' },
          mapUrl: 'https://maps.app.goo.gl/x',
          latitude: 10,
          longitude: 76,
          phones: ['+91 95264 48899'],
          links: [{ platform: lists['social-platforms'].Instagram, url: 'https://x.com' }],
        },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow('Branch links 1 > Platform')
  })
})

describe('REQ-043: a list item in use cannot be deleted', () => {
  it('REQ-043: Branch link platforms: blocked while a location links to it', async () => {
    await payload.create({
      collection: 'locations',
      data: {
        name: 'Kochi',
        status: 'coming-soon',
        links: [{ platform: lists['branch-link-platforms'].Zomato, url: 'https://zomato.com/x' }],
      },
    })
    await expect(
      remove(editor, 'branch-link-platforms', lists['branch-link-platforms'].Zomato),
    ).rejects.toThrow('1 location uses this platform.')
  })

  it('REQ-043: Social platforms: blocked while Site details links to it', async () => {
    await payload.updateGlobal({
      slug: 'site-details',
      data: {
        socialLinks: [
          { platform: lists['social-platforms'].Instagram, url: 'https://instagram.com/x' },
        ],
      },
    })
    await expect(
      remove(editor, 'social-platforms', lists['social-platforms'].Instagram),
    ).rejects.toThrow('Site details use this platform.')
    await remove(editor, 'social-platforms', lists['social-platforms'].YouTube)
  })
})

describe('REQ-044: platforms can have an icon', () => {
  it('REQ-044: platform icons are optional, SVG or PNG only', async () => {
    const jpeg = await upload(
      await sharp({ create: { width: 2, height: 2, channels: 3, background: '#004547' } })
        .jpeg()
        .toBuffer(),
      'image/jpeg',
      `photo-${++n}.jpg`,
    )
    for (const collection of ['branch-link-platforms', 'social-platforms'] as const) {
      const p = await payload.create({
        collection,
        data: { name: `Threads ${++n}`, icon: image.id },
        overrideAccess: false,
        user: editor,
      })
      expect((p.icon as Media).id, collection).toBe(image.id)
      await expect(
        payload.create({
          collection,
          data: { name: `Bad ${++n}`, icon: jpeg.id },
          overrideAccess: false,
          user: editor,
        }),
        collection,
      ).rejects.toThrow()
    }
  })

  it('REQ-044: the enquiry lists have no icon field', () => {
    for (const collection of ['guest-ranges', 'catering-occasions', 'banquet-occasions'] as const) {
      const names = payload.collections[collection].config.flattenedFields.map((f) => f.name)
      expect(names, collection).not.toContain('icon')
    }
  })
})

describe("REQ-045: filling the lists with today's values", () => {
  it('REQ-045: each empty list gets its starting values, in order', async () => {
    for (const collection of SLUGS) {
      await payload.db.deleteMany({ collection, where: {} })
    }
    const result = await seedLists(payload)
    for (const collection of SLUGS) {
      expect(result[collection], collection).toBe('added')
      expect(await namesIn(collection), collection).toEqual([...STARTING_LISTS[collection]])
    }
  })

  it('REQ-045: a list that already has items is left alone', async () => {
    await payload.update({
      collection: 'guest-ranges',
      id: lists['guest-ranges']['20 to 50'],
      data: { name: '20 to 40' },
    })
    await payload.db.deleteMany({ collection: 'social-platforms', where: {} })
    const result = await seedLists(payload)
    expect(result['guest-ranges']).toBe('skipped')
    expect(result['social-platforms']).toBe('added')
    expect(await namesIn('guest-ranges')).toEqual([
      '20 to 40',
      '50 to 100',
      '100 to 200',
      '200 or more',
    ])
  })
})
