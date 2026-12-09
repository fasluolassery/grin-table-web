/**
 * Gallery (ADR-0036): REQ-021 to REQ-024, plus REQ-014 to REQ-016 for gallery photos.
 * Calls use overrideAccess: false with a real user (or none, for the public),
 * so the access rules in src/access are exercised.
 */
import config from '@/payload.config'
import type { GalleryCategory, GalleryPhoto, Media, User } from '@/payload-types'
import { STARTING_GALLERY_CATEGORIES, seedGalleryCategories } from '@/seed/galleryCategories'
import sharp from 'sharp'
import {
  createLocalReq,
  getPayload,
  type Payload,
  type RequiredDataFromCollectionSlug,
} from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { TINY_MP4 } from './fixtures'

let payload: Payload
let n = 0
let admin: User
let editor: User
let image: Media
let interior: GalleryCategory
let events: GalleryCategory

const password = 'test-password-123'

const newUser = (data: { role?: User['role'] }) =>
  payload.create({
    collection: 'users',
    data: {
      email: `gallery${++n}@test.local`,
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

const newCategory = (user: User | null, name: string) =>
  payload.create({
    collection: 'gallery-categories',
    data: { name },
    overrideAccess: false,
    user,
  })

type PhotoInput = Partial<Omit<GalleryPhoto, 'photo' | 'category'>> & {
  photo?: number | string
  category?: number | string
}

const photoData = (data: PhotoInput = {}) =>
  ({
    photo: image.id,
    category: interior.id,
    ...data,
  }) as RequiredDataFromCollectionSlug<'gallery-photos'>

const create = (user: User | null, data: PhotoInput = {}, draft = false) =>
  payload.create({
    collection: 'gallery-photos',
    data: { ...photoData(data), _status: draft ? 'draft' : 'published' },
    draft,
    overrideAccess: false,
    user,
  })

const publicFind = () =>
  payload.find({ collection: 'gallery-photos', overrideAccess: false, sort: '_order' })

const deleteCategory = (user: User | null, id: number | string) =>
  payload.delete({ collection: 'gallery-categories', id, overrideAccess: false, user })

/** Calls the real POST /api/reorder endpoint that Payload adds for orderable collections. */
const reorder = async (user: User | null, collectionSlug: string, move: string, before: string) => {
  const endpoint = payload.config.endpoints.find(
    (e) => e.path === '/reorder' && e.method === 'post',
  )
  if (!endpoint) throw new Error('reorder endpoint missing')
  const target = (await payload.findByID({
    collection: collectionSlug as 'gallery-photos',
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

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  for (const collection of ['gallery-photos', 'gallery-categories', 'media', 'users'] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  await payload.db.deleteVersions({ collection: 'gallery-photos', where: {} })
  admin = await newUser({ role: 'admin' })
  editor = await newUser({ role: 'editor' })
  const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#FFD18B' } })
    .png()
    .toBuffer()
  image = await upload(png, 'image/png', `room-${++n}.png`)
  interior = await newCategory(admin, 'Interior')
  events = await newCategory(admin, 'Events')
})

describe('REQ-021: gallery photo fields and who manages them', () => {
  it('REQ-021: an editor can add a photo with every field', async () => {
    const p = await create(editor, {
      category: events.id,
      caption: 'Pack-up celebration',
      showOnHome: true,
    })
    expect(p).toMatchObject({ caption: 'Pack-up celebration', showOnHome: true })
    expect((p.category as GalleryCategory).name).toBe('Events')
    expect((p.photo as Media).id).toBe(image.id)
  })

  it('REQ-021: photo and category are required; caption is optional', async () => {
    for (const missing of ['photo', 'category']) {
      const data = photoData() as Record<string, unknown>
      delete data[missing]
      await expect(
        payload.create({
          collection: 'gallery-photos',
          data: data as never,
          overrideAccess: false,
          user: editor,
        }),
        missing,
      ).rejects.toThrow()
    }
    expect((await create(editor)).caption ?? null).toBeNull()
  })

  it('REQ-021: "show on home page" defaults to no', async () => {
    expect((await create(editor)).showOnHome).toBe(false)
  })

  it('REQ-021: the caption is at most 150 characters', async () => {
    await expect(create(editor, { caption: 'x'.repeat(151) })).rejects.toThrow()
  })

  it('REQ-021: admins and editors can edit and delete; the public cannot add', async () => {
    const p = await create(admin)
    await payload.update({
      collection: 'gallery-photos',
      id: p.id,
      data: { category: events.id },
      overrideAccess: false,
      user: editor,
    })
    await payload.delete({
      collection: 'gallery-photos',
      id: p.id,
      overrideAccess: false,
      user: editor,
    })
    await expect(create(null)).rejects.toThrow()
  })
})

describe('REQ-021: the category must exist', () => {
  it('REQ-021: a category id that is not in the list is refused', async () => {
    await expect(create(editor, { category: '000000000000000000000000' })).rejects.toThrow()
  })
})

describe('REQ-022: gallery photos accept images only', () => {
  it('REQ-022: a video from the media library is refused', async () => {
    const video = await upload(TINY_MP4, 'video/mp4', `clip-${++n}.mp4`)
    expect(video.mimeType).toBe('video/mp4')
    await expect(create(editor, { photo: video.id })).rejects.toThrow()
  })
})

describe('REQ-014 to REQ-016 for gallery photos', () => {
  it('REQ-014: a draft photo is hidden from the public', async () => {
    await create(editor, {}, true)
    expect((await publicFind()).totalDocs).toBe(0)
  })

  it('REQ-015: the public cannot read the version history', async () => {
    await create(editor)
    await expect(
      payload.findVersions({ collection: 'gallery-photos', overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('REQ-016: an editor can drag a photo into place, and the site order follows', async () => {
    const a = await create(editor, { caption: 'A' })
    const b = await create(editor, { caption: 'B' })
    const c = await create(editor, { caption: 'C' })
    expect((await publicFind()).docs.map((d) => d.id)).toEqual([a.id, b.id, c.id])
    const res = await reorder(editor, 'gallery-photos', String(c.id), String(a.id))
    expect(res instanceof Response && res.status).toBe(200)
    expect((await publicFind()).docs.map((d) => d.id)).toEqual([c.id, a.id, b.id])
  })
})

describe('REQ-023: editable gallery categories', () => {
  it('REQ-023: an editor can add, rename and delete a category', async () => {
    const c = await newCategory(editor, 'Kitchen')
    await payload.update({
      collection: 'gallery-categories',
      id: c.id,
      data: { name: 'Open kitchen' },
      overrideAccess: false,
      user: editor,
    })
    await deleteCategory(editor, c.id)
  })

  it('REQ-023: the public can read categories but not add them', async () => {
    const seen = await payload.find({ collection: 'gallery-categories', overrideAccess: false })
    expect(seen.totalDocs).toBe(2)
    await expect(newCategory(null, 'Bar')).rejects.toThrow()
  })

  it('REQ-023: category names are required and unique', async () => {
    await expect(newCategory(editor, '')).rejects.toThrow()
    await expect(newCategory(editor, 'Interior')).rejects.toThrow()
  })

  it('REQ-023: an editor can drag categories into order', async () => {
    const order = async () =>
      (await payload.find({ collection: 'gallery-categories', sort: '_order' })).docs.map(
        (d) => d.name,
      )
    expect(await order()).toEqual(['Interior', 'Events'])
    const res = await reorder(editor, 'gallery-categories', String(events.id), String(interior.id))
    expect(res instanceof Response && res.status).toBe(200)
    expect(await order()).toEqual(['Events', 'Interior'])
  })

  it('REQ-023: the starting four are added, in order, to an empty list only', async () => {
    await payload.db.deleteMany({ collection: 'gallery-categories', where: {} })
    expect(await seedGalleryCategories(payload)).toBe('added')
    const names = async () =>
      (await payload.find({ collection: 'gallery-categories', sort: '_order' })).docs.map(
        (d) => d.name,
      )
    expect(await names()).toEqual([...STARTING_GALLERY_CATEGORIES])
    // An editor renames one; running the command again must not bring the old name back.
    const first = (await payload.find({ collection: 'gallery-categories', sort: '_order' })).docs[0]
    await payload.update({
      collection: 'gallery-categories',
      id: first.id,
      data: { name: 'Interiors' },
    })
    expect(await seedGalleryCategories(payload)).toBe('skipped')
    expect(await names()).toEqual(['Interiors', 'Table settings', 'Atmosphere', 'Events'])
  })
})

describe('REQ-024: a category in use cannot be deleted', () => {
  it('REQ-024: deleting is blocked, and the message says how many photos use it', async () => {
    await create(editor)
    await create(editor, {}, true) // drafts count too
    await expect(deleteCategory(editor, interior.id)).rejects.toThrow(
      '2 photos use this category. Move them to another category first.',
    )
    const still = await payload.findByID({ collection: 'gallery-categories', id: interior.id })
    expect(still.name).toBe('Interior')
  })

  it('REQ-024: once its photos are moved, the category can be deleted', async () => {
    const p = await create(editor)
    await expect(deleteCategory(editor, interior.id)).rejects.toThrow('1 photo uses this category')
    await payload.update({
      collection: 'gallery-photos',
      id: p.id,
      data: { category: events.id },
      overrideAccess: false,
      user: editor,
    })
    await deleteCategory(editor, interior.id)
  })
})
