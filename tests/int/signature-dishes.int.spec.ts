/**
 * Signature dishes (ADR-0051): REQ-064, REQ-065, plus REQ-014 to REQ-016 for dishes.
 * Calls use overrideAccess: false with a real user (or none, for the public),
 * so the access rules in src/access are exercised.
 */
import config from '@/payload.config'
import type { Media, User } from '@/payload-types'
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
let editor: User
let image: Media

const newUser = (data: { role?: User['role'] }) =>
  payload.create({
    collection: 'users',
    data: {
      email: `dish${++n}@test.local`,
      password: 'test-password-123',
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

type DishInput = { name?: string; photo?: number | string }

const create = (user: User | null, data: DishInput = {}, draft = false) =>
  payload.create({
    collection: 'signature-dishes',
    data: {
      name: 'Mandi Platter',
      photo: image.id,
      ...data,
      _status: draft ? 'draft' : 'published',
    } as RequiredDataFromCollectionSlug<'signature-dishes'>,
    draft,
    overrideAccess: false,
    user,
  })

const publicFind = () =>
  payload.find({ collection: 'signature-dishes', overrideAccess: false, sort: '_order' })

/** Calls the real POST /api/reorder endpoint that Payload adds for orderable collections. */
const reorder = async (user: User | null, collectionSlug: string, move: string, before: string) => {
  const endpoint = payload.config.endpoints.find(
    (e) => e.path === '/reorder' && e.method === 'post',
  )
  if (!endpoint) throw new Error('reorder endpoint missing')
  const target = (await payload.findByID({
    collection: collectionSlug as 'signature-dishes',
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
  for (const collection of ['signature-dishes', 'media', 'users'] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  editor = await newUser({ role: 'editor' })
  // A landscape photo: any shape is accepted (Q109a).
  const wide = await sharp({
    create: { width: 16, height: 9, channels: 3, background: '#FF634A' },
  })
    .png()
    .toBuffer()
  image = await upload(wide, 'image/png', `dish-${++n}.png`)
})

describe('REQ-064: signature dish fields and who manages them', () => {
  it('REQ-064: an editor adds a dish with its name and photo; the public reads it', async () => {
    await create(editor)
    const [dish] = (await publicFind()).docs
    expect(dish.name).toBe('Mandi Platter')
    expect((dish.photo as Media).id).toBe(image.id)
  })

  it('REQ-064: name and photo are both required', async () => {
    await expect(create(editor, { name: '' })).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'signature-dishes',
        data: { name: 'No photo', _status: 'published' } as never,
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow()
  })

  it('REQ-064: the name is at most 60 characters', async () => {
    await expect(create(editor, { name: 'x'.repeat(61) })).rejects.toThrow()
  })

  it('REQ-064: only the name and photo are stored (Q114a)', () => {
    const names = payload.collections['signature-dishes'].config.fields
      .map((f) => ('name' in f ? f.name : null))
      .filter((name) => name && !name.startsWith('_') && !['createdAt', 'updatedAt'].includes(name))
    expect(names).toEqual(['name', 'photo'])
  })

  it('REQ-064: editors can edit and delete; the public cannot add', async () => {
    const dish = await create(editor)
    await payload.update({
      collection: 'signature-dishes',
      id: dish.id,
      data: { name: 'Alfaham' },
      overrideAccess: false,
      user: editor,
    })
    await payload.delete({
      collection: 'signature-dishes',
      id: dish.id,
      overrideAccess: false,
      user: editor,
    })
    await expect(create(null)).rejects.toThrow()
  })

  it('REQ-064: a photo a dish uses cannot be deleted', async () => {
    await create(editor)
    await expect(
      payload.delete({ collection: 'media', id: image.id, overrideAccess: false, user: editor }),
    ).rejects.toThrow('1 signature dish uses this file.')
  })
})

describe('REQ-065: dish photos are images of any shape, cropped around a focus point', () => {
  it('REQ-065: a video is refused', async () => {
    const clip = await upload(TINY_MP4, 'video/mp4', `v-${++n}.mp4`)
    await expect(create(editor, { photo: clip.id })).rejects.toThrow()
  })

  it('REQ-065: a landscape photo is accepted, and the photo keeps a focus point', async () => {
    await create(editor)
    const moved = await payload.update({
      collection: 'media',
      id: image.id,
      data: { focalX: 30, focalY: 70 },
      overrideAccess: true,
    })
    expect([moved.width, moved.height]).toEqual([16, 9])
    expect([moved.focalX, moved.focalY]).toEqual([30, 70])
  })
})

describe('REQ-014 to REQ-016 for signature dishes', () => {
  it('REQ-014: a draft dish is hidden from the public', async () => {
    await create(editor, {}, true)
    expect((await publicFind()).totalDocs).toBe(0)
  })

  it('REQ-015: the public cannot read the version history', async () => {
    await create(editor)
    await expect(
      payload.findVersions({ collection: 'signature-dishes', overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('REQ-016: an editor can drag a dish into place, and the site order follows', async () => {
    const a = await create(editor, { name: 'A' })
    const b = await create(editor, { name: 'B' })
    const c = await create(editor, { name: 'C' })
    expect((await publicFind()).docs.map((d) => d.id)).toEqual([a.id, b.id, c.id])
    const res = await reorder(editor, 'signature-dishes', String(c.id), String(a.id))
    expect(res instanceof Response && res.status).toBe(200)
    expect((await publicFind()).docs.map((d) => d.id)).toEqual([c.id, a.id, b.id])
  })
})
