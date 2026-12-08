/**
 * Catering services (ADR-0039): REQ-028 and REQ-029, plus REQ-014 to REQ-016 for this collection.
 * Calls use overrideAccess: false with a real user (or none, for the public),
 * so the access rules in src/access are exercised.
 */
import config from '@/payload.config'
import type { CateringService, Media, User } from '@/payload-types'
import sharp from 'sharp'
import {
  createLocalReq,
  getPayload,
  type Payload,
  type RequiredDataFromCollectionSlug,
} from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

let payload: Payload
let n = 0
let admin: User
let editor: User
let png: Media
let svg: Media
let jpeg: Media

const password = 'test-password-123'

const newUser = (data: { role?: User['role'] }) =>
  payload.create({
    collection: 'users',
    data: {
      email: `catering${++n}@test.local`,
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

type ServiceInput = Partial<Omit<CateringService, 'icon' | 'photo'>> & {
  icon?: number | string
  photo?: number | string
}

const serviceData = (data: ServiceInput = {}) =>
  ({
    name: `Service ${++n}`,
    description: 'Food for your celebration, served where you are.',
    ...data,
  }) as RequiredDataFromCollectionSlug<'catering-services'>

const create = (user: User | null, data: ServiceInput = {}, draft = false) =>
  payload.create({
    collection: 'catering-services',
    data: { ...serviceData(data), _status: draft ? 'draft' : 'published' },
    draft,
    overrideAccess: false,
    user,
  })

const publicFind = () =>
  payload.find({ collection: 'catering-services', overrideAccess: false, sort: '_order' })

/** Calls the real POST /api/reorder endpoint that Payload adds for orderable collections. */
const reorder = async (user: User | null, move: string, before: string) => {
  const endpoint = payload.config.endpoints.find(
    (e) => e.path === '/reorder' && e.method === 'post',
  )
  if (!endpoint) throw new Error('reorder endpoint missing')
  const target = (await payload.findByID({ collection: 'catering-services', id: before })) as {
    _order: string
  }
  const req = await createLocalReq(user ? { user: { ...user, collection: 'users' } } : {}, payload)
  req.json = async () => ({
    collectionSlug: 'catering-services',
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
  for (const collection of ['catering-services', 'media', 'users'] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  await payload.db.deleteVersions({ collection: 'catering-services', where: {} })
  admin = await newUser({ role: 'admin' })
  editor = await newUser({ role: 'editor' })
  const solid = sharp({ create: { width: 2, height: 2, channels: 3, background: '#004547' } })
  png = await upload(await solid.clone().png().toBuffer(), 'image/png', `icon-${++n}.png`)
  jpeg = await upload(await solid.clone().jpeg().toBuffer(), 'image/jpeg', `photo-${++n}.jpg`)
  svg = await upload(
    Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="10"/></svg>',
    ),
    'image/svg+xml',
    `icon-${++n}.svg`,
  )
})

describe('REQ-028: catering service fields and who manages them', () => {
  it('REQ-028: an editor can add a service with every field', async () => {
    const s = await create(editor, {
      name: 'Film sets',
      description: 'Meals for cast and crew.',
      icon: svg.id,
      photo: jpeg.id,
    })
    expect(s).toMatchObject({ name: 'Film sets', description: 'Meals for cast and crew.' })
    expect((s.icon as Media).id).toBe(svg.id)
    expect((s.photo as Media).id).toBe(jpeg.id)
  })

  it('REQ-028: name and short description are required; icon and photo are optional', async () => {
    for (const missing of ['name', 'description']) {
      const data = serviceData() as Record<string, unknown>
      delete data[missing]
      await expect(
        payload.create({
          collection: 'catering-services',
          data: data as never,
          overrideAccess: false,
          user: editor,
        }),
        missing,
      ).rejects.toThrow()
    }
    const s = await create(editor)
    expect(s.icon ?? null).toBeNull()
    expect(s.photo ?? null).toBeNull()
  })

  it('REQ-028: the short description is at most 300 characters', async () => {
    await expect(create(editor, { description: 'x'.repeat(301) })).rejects.toThrow()
  })

  it('REQ-028: the photo accepts images only', async () => {
    const video = await upload(Buffer.from('not really a video'), 'video/mp4', `clip-${++n}.mp4`)
    await expect(create(editor, { photo: video.id })).rejects.toThrow()
  })

  it('REQ-028: admins and editors can edit and delete; the public cannot add', async () => {
    const s = await create(admin)
    await payload.update({
      collection: 'catering-services',
      id: s.id,
      data: { name: 'Weddings' },
      overrideAccess: false,
      user: editor,
    })
    await payload.delete({
      collection: 'catering-services',
      id: s.id,
      overrideAccess: false,
      user: editor,
    })
    await expect(create(null)).rejects.toThrow()
  })
})

describe('REQ-029: the icon must be SVG or PNG', () => {
  it('REQ-029: SVG and PNG icons are accepted', async () => {
    expect(((await create(editor, { icon: svg.id })).icon as Media).id).toBe(svg.id)
    expect(((await create(editor, { icon: png.id })).icon as Media).id).toBe(png.id)
  })

  it('REQ-029: a JPEG or a video is refused as an icon', async () => {
    const video = await upload(Buffer.from('not really a video'), 'video/mp4', `clip-${++n}.mp4`)
    await expect(create(editor, { icon: jpeg.id })).rejects.toThrow()
    await expect(create(editor, { icon: video.id })).rejects.toThrow()
  })
})

describe('REQ-014 to REQ-016 for catering services', () => {
  it('REQ-014: a draft service is hidden from the public', async () => {
    await create(editor, {}, true)
    expect((await publicFind()).totalDocs).toBe(0)
  })

  it('REQ-015: the public cannot read the version history', async () => {
    await create(editor)
    await expect(
      payload.findVersions({ collection: 'catering-services', overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('REQ-016: an editor can drag services into order, and the site order follows', async () => {
    const a = await create(editor)
    const b = await create(editor)
    expect((await publicFind()).docs.map((d) => d.id)).toEqual([a.id, b.id])
    const res = await reorder(editor, String(b.id), String(a.id))
    expect(res instanceof Response && res.status).toBe(200)
    expect((await publicFind()).docs.map((d) => d.id)).toEqual([b.id, a.id])
  })
})
