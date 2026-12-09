/**
 * Banquet (ADR-0038): REQ-025 to REQ-027, plus REQ-014 to REQ-016 for spaces and packages.
 * Calls use overrideAccess: false with a real user (or none, for the public),
 * so the access rules in src/access are exercised.
 */
import config from '@/payload.config'
import type { BanquetPackage, BanquetSpace, Media, User } from '@/payload-types'
import sharp from 'sharp'
import {
  createLocalReq,
  getPayload,
  type Payload,
  type RequiredDataFromCollectionSlug,
} from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { TINY_MP4 } from './fixtures'

import { type ListIds, resetLists } from './lists.helper'

let payload: Payload
let n = 0
let admin: User
let editor: User
let image: Media
let lists: ListIds

const password = 'test-password-123'

const newUser = (data: { role?: User['role'] }) =>
  payload.create({
    collection: 'users',
    data: {
      email: `banquet${++n}@test.local`,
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

type SpaceInput = Partial<Omit<BanquetSpace, 'photos' | 'type'>> & {
  photos?: (number | string)[]
  type?: number | string
}
type PackageInput = Partial<Omit<BanquetPackage, 'availableIn'>> & {
  availableIn?: (number | string)[]
}

const spaceData = (data: SpaceInput = {}) =>
  ({
    name: `Room ${++n}`,
    type: lists['space-types']['Private dining room'],
    capacity: 12,
    photos: [image.id],
    ...data,
  }) as RequiredDataFromCollectionSlug<'banquet-spaces'>

const packageData = (data: PackageInput = {}) =>
  ({
    name: `Package ${++n}`,
    description: 'A private table for a family celebration.',
    highlights: ['Cake table setup'],
    ...data,
  }) as RequiredDataFromCollectionSlug<'banquet-packages'>

const createSpace = (user: User | null, data: SpaceInput = {}, draft = false) =>
  payload.create({
    collection: 'banquet-spaces',
    data: { ...spaceData(data), _status: draft ? 'draft' : 'published' },
    draft,
    overrideAccess: false,
    user,
  })

const createPackage = (user: User | null, data: PackageInput = {}, draft = false) =>
  payload.create({
    collection: 'banquet-packages',
    data: { ...packageData(data), _status: draft ? 'draft' : 'published' },
    draft,
    overrideAccess: false,
    user,
  })

const publicFind = (collection: 'banquet-spaces' | 'banquet-packages') =>
  payload.find({ collection, overrideAccess: false, sort: '_order' })

/** Every value in `data` must be refused on create. */
const expectRefused = async (
  collection: 'banquet-spaces' | 'banquet-packages',
  cases: Record<string, Record<string, unknown>>,
) => {
  for (const [label, data] of Object.entries(cases)) {
    await expect(
      payload.create({ collection, data: data as never, overrideAccess: false, user: editor }),
      label,
    ).rejects.toThrow()
  }
}

const without = (data: Record<string, unknown>, key: string) => {
  const copy = { ...data }
  delete copy[key]
  return copy
}

/** Calls the real POST /api/reorder endpoint that Payload adds for orderable collections. */
const reorder = async (user: User | null, collectionSlug: string, move: string, before: string) => {
  const endpoint = payload.config.endpoints.find(
    (e) => e.path === '/reorder' && e.method === 'post',
  )
  if (!endpoint) throw new Error('reorder endpoint missing')
  const target = (await payload.findByID({
    collection: collectionSlug as 'banquet-spaces',
    id: before,
  })) as { _order: string }
  const req = await createLocalReq(user ? { user: { ...user, collection: 'users' } } : {}, payload)
  req.json = async () => ({
    collectionSlug,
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

const ids = (list: BanquetPackage['availableIn']) =>
  (list ?? []).map((s) => (typeof s === 'object' ? s.id : s))

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  for (const collection of ['banquet-packages', 'banquet-spaces', 'media', 'users'] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  lists = await resetLists(payload)
  await payload.db.deleteVersions({ collection: 'banquet-spaces', where: {} })
  await payload.db.deleteVersions({ collection: 'banquet-packages', where: {} })
  admin = await newUser({ role: 'admin' })
  editor = await newUser({ role: 'editor' })
  const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#FF634A' } })
    .png()
    .toBuffer()
  image = await upload(png, 'image/png', `space-${++n}.png`)
})

describe('REQ-025: banquet spaces', () => {
  it('REQ-025: an editor can add a space with every field', async () => {
    const second = await upload(
      await sharp({ create: { width: 2, height: 2, channels: 3, background: '#004547' } })
        .png()
        .toBuffer(),
      'image/png',
      `space-${++n}.png`,
    )
    const s = await createSpace(editor, {
      name: 'Board Room',
      type: lists['space-types']['Board room'],
      capacity: 24,
      photos: [image.id, second.id],
      description: 'For corporate meetings.',
      features: ['Projector', 'Private entrance'],
    })
    expect((s.type as { name: string }).name).toBe('Board room')
    expect(s).toMatchObject({
      name: 'Board Room',
      capacity: 24,
      description: 'For corporate meetings.',
      features: ['Projector', 'Private entrance'],
    })
    expect((s.photos as Media[]).map((p) => p.id)).toEqual([image.id, second.id])
  })

  it('REQ-025: name, type, capacity and at least one photo are required', async () => {
    const base = spaceData() as Record<string, unknown>
    await expectRefused('banquet-spaces', {
      'no name': without(base, 'name'),
      'no type': without(base, 'type'),
      'no capacity': without(base, 'capacity'),
      'no photos': without(base, 'photos'),
      'empty photos': { ...base, photos: [] },
    })
  })

  it('REQ-025: type must be from the Space types list; capacity is a whole number of at least 1', async () => {
    const base = spaceData() as Record<string, unknown>
    await expectRefused('banquet-spaces', {
      'type not in the list': { ...base, type: '000000000000000000000000' },
      'capacity 0': { ...base, capacity: 0 },
      'capacity 12.5': { ...base, capacity: 12.5 },
    })
  })

  it('REQ-025: description and features are optional', async () => {
    const s = await createSpace(editor)
    expect(s.description ?? null).toBeNull()
    expect(s.features ?? []).toEqual([])
  })

  it('REQ-025: photos accept images only', async () => {
    const video = await upload(TINY_MP4, 'video/mp4', `clip-${++n}.mp4`)
    await expect(createSpace(editor, { photos: [video.id] })).rejects.toThrow()
  })

  it('REQ-025: admins and editors can edit and delete; the public cannot add', async () => {
    const s = await createSpace(admin)
    await payload.update({
      collection: 'banquet-spaces',
      id: s.id,
      data: { capacity: 30 },
      overrideAccess: false,
      user: editor,
    })
    await payload.delete({
      collection: 'banquet-spaces',
      id: s.id,
      overrideAccess: false,
      user: editor,
    })
    await expect(createSpace(null)).rejects.toThrow()
  })
})

describe('REQ-026: banquet packages', () => {
  it('REQ-026: an editor can add a package with every field', async () => {
    const room = await createSpace(editor)
    const p = await createPackage(editor, {
      name: 'Birthday celebration',
      highlights: ['Cake table setup', 'Balloon decor'],
      availableIn: [room.id],
      minGuests: 10,
    })
    expect(p).toMatchObject({
      name: 'Birthday celebration',
      highlights: ['Cake table setup', 'Balloon decor'],
      minGuests: 10,
    })
    expect(ids(p.availableIn)).toEqual([room.id])
  })

  it('REQ-026: name, short description and at least one highlight are required', async () => {
    const base = packageData() as Record<string, unknown>
    await expectRefused('banquet-packages', {
      'no name': without(base, 'name'),
      'no description': without(base, 'description'),
      'no highlights': without(base, 'highlights'),
      'empty highlights': { ...base, highlights: [] },
    })
  })

  it('REQ-026: minimum guests is a whole number of at least 1, and optional', async () => {
    const base = packageData() as Record<string, unknown>
    await expectRefused('banquet-packages', {
      'min 0': { ...base, minGuests: 0 },
      'min 2.5': { ...base, minGuests: 2.5 },
    })
    const p = await createPackage(editor)
    expect(p.minGuests ?? null).toBeNull()
    expect(ids(p.availableIn)).toEqual([])
  })

  it('REQ-026: packages have no price field', async () => {
    const p = await createPackage(editor, { price: 5000 } as never)
    expect('price' in p).toBe(false)
  })

  it('REQ-026: admins and editors can edit and delete; the public cannot add', async () => {
    const p = await createPackage(admin)
    await payload.update({
      collection: 'banquet-packages',
      id: p.id,
      data: { minGuests: 20 },
      overrideAccess: false,
      user: editor,
    })
    await payload.delete({
      collection: 'banquet-packages',
      id: p.id,
      overrideAccess: false,
      user: editor,
    })
    await expect(createPackage(null)).rejects.toThrow()
  })
})

describe('REQ-026: available-in spaces must exist', () => {
  it('REQ-026: a space id that does not exist is refused, even next to a real one', async () => {
    const room = await createSpace(editor)
    await expect(
      createPackage(editor, { availableIn: [room.id, '000000000000000000000000'] }),
    ).rejects.toThrow()
    const ok = await createPackage(editor, { availableIn: [room.id] })
    expect(ids(ok.availableIn)).toEqual([room.id])
  })
})

describe('REQ-027: deleting a space removes it from packages', () => {
  it('REQ-027: published and draft packages lose the deleted space and keep the others', async () => {
    const a = await createSpace(editor, { name: 'A' })
    const b = await createSpace(editor, { name: 'B' })
    const published = await createPackage(editor, { availableIn: [a.id, b.id] })
    const draft = await createPackage(editor, { availableIn: [a.id] }, true)
    await payload.delete({
      collection: 'banquet-spaces',
      id: a.id,
      overrideAccess: false,
      user: editor,
    })
    const after = async (id: number | string) =>
      ids(
        (
          await payload.findByID({
            collection: 'banquet-packages',
            id,
            draft: true,
            depth: 0,
          })
        ).availableIn,
      )
    expect(await after(published.id)).toEqual([b.id])
    expect(await after(draft.id)).toEqual([])
    // The draft stays a draft; the published package stays published.
    expect((await publicFind('banquet-packages')).docs.map((d) => d.id)).toEqual([published.id])
  })
})

describe('REQ-027: unpublished edits too', () => {
  it('REQ-027: an unpublished edit that added the space loses it; the live version is untouched', async () => {
    const a = await createSpace(editor, { name: 'A' })
    const b = await createSpace(editor, { name: 'B' })
    const pkg = await createPackage(editor, { availableIn: [b.id] })
    // An editor starts an unpublished edit that adds space A.
    await payload.update({
      collection: 'banquet-packages',
      id: pkg.id,
      data: { availableIn: [a.id, b.id] },
      draft: true,
      overrideAccess: false,
      user: editor,
    })
    await payload.delete({
      collection: 'banquet-spaces',
      id: a.id,
      overrideAccess: false,
      user: editor,
    })
    const draft = await payload.findByID({
      collection: 'banquet-packages',
      id: pkg.id,
      draft: true,
      depth: 0,
    })
    expect(ids(draft.availableIn)).toEqual([b.id])
    const live = await publicFind('banquet-packages')
    expect(ids((live.docs[0] as BanquetPackage).availableIn)).toEqual([b.id])
  })
})

describe('REQ-027: live version and unpublished edit together', () => {
  it('REQ-027: both lose the space; the edit stays unpublished and nothing is republished', async () => {
    const a = await createSpace(editor, { name: 'A' })
    const b = await createSpace(editor, { name: 'B' })
    const pkg = await createPackage(editor, { name: 'Live name', availableIn: [a.id, b.id] })
    await payload.update({
      collection: 'banquet-packages',
      id: pkg.id,
      data: { name: 'Draft name', availableIn: [a.id] },
      draft: true,
      overrideAccess: false,
      user: editor,
    })
    const versionsBefore = (
      await payload.findVersions({
        collection: 'banquet-packages',
        where: { parent: { equals: pkg.id } },
      })
    ).totalDocs
    await payload.delete({
      collection: 'banquet-spaces',
      id: a.id,
      overrideAccess: false,
      user: editor,
    })

    const live = (await publicFind('banquet-packages')).docs[0] as BanquetPackage
    expect(live.name).toBe('Live name')
    expect(ids(live.availableIn)).toEqual([b.id])

    const draft = await payload.findByID({
      collection: 'banquet-packages',
      id: pkg.id,
      draft: true,
      depth: 0,
    })
    expect(draft.name).toBe('Draft name')
    expect(draft._status).toBe('draft')
    expect(ids(draft.availableIn)).toEqual([])

    const versionsAfter = (
      await payload.findVersions({
        collection: 'banquet-packages',
        where: { parent: { equals: pkg.id } },
      })
    ).totalDocs
    expect(versionsAfter).toBe(versionsBefore)
  })
})

describe('REQ-014 to REQ-016 for banquet spaces and packages', () => {
  it('REQ-014: draft spaces and packages are hidden from the public', async () => {
    await createSpace(editor, {}, true)
    await createPackage(editor, {}, true)
    expect((await publicFind('banquet-spaces')).totalDocs).toBe(0)
    expect((await publicFind('banquet-packages')).totalDocs).toBe(0)
  })

  it('REQ-015: the public cannot read the version history', async () => {
    await createSpace(editor)
    await createPackage(editor)
    for (const collection of ['banquet-spaces', 'banquet-packages'] as const) {
      await expect(payload.findVersions({ collection, overrideAccess: false })).rejects.toThrow()
    }
  })

  it('REQ-016: an editor can drag spaces and packages into order', async () => {
    const s1 = await createSpace(editor)
    const s2 = await createSpace(editor)
    const p1 = await createPackage(editor)
    const p2 = await createPackage(editor)
    for (const [slug, first, second] of [
      ['banquet-spaces', s1.id, s2.id],
      ['banquet-packages', p1.id, p2.id],
    ] as const) {
      expect((await publicFind(slug)).docs.map((d) => d.id)).toEqual([first, second])
      const res = await reorder(editor, slug, String(second), String(first))
      expect(res instanceof Response && res.status, slug).toBe(200)
      expect((await publicFind(slug)).docs.map((d) => d.id)).toEqual([second, first])
    }
  })
})
