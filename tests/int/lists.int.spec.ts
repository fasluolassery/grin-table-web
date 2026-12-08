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
  for (const collection of [
    'team-members',
    'job-openings',
    'banquet-spaces',
    'locations',
    'media',
    'users',
  ] as const) {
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
        collection: 'teams',
        data: { name: '' },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'teams',
        data: { name: 'Kitchen' },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow()
    const slug = payload.collections.teams.config.flattenedFields.find((f) => f.name === 'name')
    expect(slug && 'unique' in slug && slug.unique).toBe(true)
  })

  it('REQ-042: an editor can drag list items into order', async () => {
    const { Kitchen, Management } = lists.teams
    const res = await reorder(editor, 'teams', Management, Kitchen)
    expect(res.status).toBe(200)
    expect(await namesIn('teams')).toEqual(['Management', 'Kitchen', 'Service'])
  })

  it('REQ-042: a renamed item shows its new name wherever it is used', async () => {
    const member = await payload.create({
      collection: 'team-members',
      data: { name: 'A', role: 'Cook', photo: image.id, team: lists.teams.Kitchen },
    })
    await payload.update({
      collection: 'teams',
      id: lists.teams.Kitchen,
      data: { name: 'Culinary' },
      overrideAccess: false,
      user: editor,
    })
    const again = await payload.findByID({ collection: 'team-members', id: member.id })
    expect((again.team as { name: string }).name).toBe('Culinary')
  })

  it('REQ-042: a field only accepts an item from its own list', async () => {
    // A Social platforms item is not a Branch link platform.
    await expect(
      payload.create({
        collection: 'locations',
        data: {
          name: 'Kochi',
          status: 'open',
          address: 'Main Road',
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
  it('REQ-043: Teams: blocked while team members or job openings use it', async () => {
    const kitchen = lists.teams.Kitchen
    await payload.create({
      collection: 'team-members',
      data: { name: 'A', role: 'Cook', photo: image.id, team: kitchen },
    })
    await payload.create({
      collection: 'job-openings',
      data: {
        title: 'Commis Chef',
        team: kitchen,
        jobType: lists['job-types']['Full-time'],
        description: {
          root: {
            type: 'root',
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
            children: [
              {
                type: 'paragraph',
                direction: 'ltr',
                format: '',
                indent: 0,
                version: 1,
                textFormat: 0,
                children: [
                  {
                    type: 'text',
                    text: 'Cook.',
                    detail: 0,
                    format: 0,
                    mode: 'normal',
                    style: '',
                    version: 1,
                  },
                ],
              },
            ],
          },
        },
        _status: 'draft',
      },
      draft: true,
    })
    await expect(remove(editor, 'teams', kitchen)).rejects.toThrow(
      '1 team member and 1 job opening use this team. Move them to another team first.',
    )
    await expect(remove(editor, 'job-types', lists['job-types']['Full-time'])).rejects.toThrow(
      '1 job opening uses this job type.',
    )
    // An unused item can still be deleted.
    await remove(editor, 'teams', lists.teams.Service)
  })

  it('REQ-043: Space types: blocked while a banquet space uses it', async () => {
    await payload.create({
      collection: 'banquet-spaces',
      data: {
        name: 'Board Room',
        type: lists['space-types']['Board room'],
        capacity: 24,
        photos: [image.id],
        _status: 'published',
      },
    })
    await expect(remove(editor, 'space-types', lists['space-types']['Board room'])).rejects.toThrow(
      '1 banquet space uses this space type.',
    )
  })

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

  it('REQ-044: the other lists have no icon field', () => {
    for (const collection of ['teams', 'job-types', 'space-types'] as const) {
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
      collection: 'teams',
      id: lists.teams.Kitchen,
      data: { name: 'Culinary' },
    })
    await payload.db.deleteMany({ collection: 'job-types', where: {} })
    const result = await seedLists(payload)
    expect(result.teams).toBe('skipped')
    expect(result['job-types']).toBe('added')
    expect(await namesIn('teams')).toEqual(['Culinary', 'Service', 'Management'])
  })
})
