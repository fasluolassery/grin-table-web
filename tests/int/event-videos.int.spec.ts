/**
 * Event videos (ADR-0052): REQ-066, REQ-067, plus REQ-014 to REQ-016 for event videos.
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
let clip: Media

const newUser = (data: { role?: User['role'] }) =>
  payload.create({
    collection: 'users',
    data: {
      email: `events${++n}@test.local`,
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

type VideoInput = { title?: string; video?: number | string; poster?: number | string }

const create = (user: User | null, data: VideoInput = {}, draft = false) =>
  payload.create({
    collection: 'event-videos',
    data: {
      title: 'Business Conference',
      video: clip.id,
      poster: image.id,
      ...data,
      _status: draft ? 'draft' : 'published',
    } as RequiredDataFromCollectionSlug<'event-videos'>,
    draft,
    overrideAccess: false,
    user,
  })

const publicFind = () =>
  payload.find({ collection: 'event-videos', overrideAccess: false, sort: '_order' })

/** Calls the real POST /api/reorder endpoint that Payload adds for orderable collections. */
const reorder = async (user: User | null, collectionSlug: string, move: string, before: string) => {
  const endpoint = payload.config.endpoints.find(
    (e) => e.path === '/reorder' && e.method === 'post',
  )
  if (!endpoint) throw new Error('reorder endpoint missing')
  const target = (await payload.findByID({
    collection: collectionSlug as 'event-videos',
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
  for (const collection of ['event-videos', 'media', 'users'] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  editor = await newUser({ role: 'editor' })
  const png = await sharp({
    create: { width: 16, height: 9, channels: 3, background: '#FF634A' },
  })
    .png()
    .toBuffer()
  image = await upload(png, 'image/png', `poster-${++n}.png`)
  clip = await upload(TINY_MP4, 'video/mp4', `clip-${++n}.mp4`)
})

describe('REQ-066: event video fields and who manages them', () => {
  it('REQ-066: an editor adds a video with its title and still image; the public reads it', async () => {
    await create(editor)
    const [v] = (await publicFind()).docs
    expect(v.title).toBe('Business Conference')
    expect((v.video as Media).mimeType).toBe('video/mp4')
    expect((v.poster as Media).id).toBe(image.id)
  })

  it('REQ-066: title, video and still image are all required (Q112a)', async () => {
    await expect(create(editor, { title: '' })).rejects.toThrow()
    for (const missing of ['video', 'poster']) {
      const data = { title: 'X', video: clip.id, poster: image.id, _status: 'published' }
      delete (data as Record<string, unknown>)[missing]
      await expect(
        payload.create({
          collection: 'event-videos',
          data: data as never,
          overrideAccess: false,
          user: editor,
        }),
        missing,
      ).rejects.toThrow()
    }
  })

  it('REQ-066: the title is at most 60 characters', async () => {
    await expect(create(editor, { title: 'x'.repeat(61) })).rejects.toThrow()
  })

  it('REQ-066: no length field: the site reads it from the file (Q115a)', () => {
    const names = payload.collections['event-videos'].config.fields
      .map((f) => ('name' in f ? f.name : null))
      .filter((name) => name && !name.startsWith('_') && !['createdAt', 'updatedAt'].includes(name))
    expect(names).toEqual(['title', 'video', 'poster'])
  })

  it('REQ-066: editors can edit and delete; the public cannot add', async () => {
    const v = await create(editor)
    await payload.update({
      collection: 'event-videos',
      id: v.id,
      data: { title: 'Team Outing' },
      overrideAccess: false,
      user: editor,
    })
    await payload.delete({
      collection: 'event-videos',
      id: v.id,
      overrideAccess: false,
      user: editor,
    })
    await expect(create(null)).rejects.toThrow()
  })

  it('REQ-066: a video or still image in use cannot be deleted', async () => {
    await create(editor)
    for (const file of [clip, image]) {
      await expect(
        payload.delete({ collection: 'media', id: file.id, overrideAccess: false, user: editor }),
      ).rejects.toThrow('1 event video uses this file.')
    }
  })
})

describe('REQ-067: the right kind of file in each place', () => {
  it('REQ-067: the video must be a video', async () => {
    await expect(create(editor, { video: image.id })).rejects.toThrow()
  })

  it('REQ-067: the still image must be an image', async () => {
    await expect(create(editor, { poster: clip.id })).rejects.toThrow()
  })
})

describe('REQ-014 to REQ-016 for event videos', () => {
  it('REQ-014: a draft video is hidden from the public', async () => {
    await create(editor, {}, true)
    expect((await publicFind()).totalDocs).toBe(0)
  })

  it('REQ-015: the public cannot read the version history', async () => {
    await create(editor)
    await expect(
      payload.findVersions({ collection: 'event-videos', overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('REQ-016: an editor can drag a video into place, and the site order follows', async () => {
    const a = await create(editor, { title: 'A' })
    const b = await create(editor, { title: 'B' })
    const c = await create(editor, { title: 'C' })
    expect((await publicFind()).docs.map((d) => d.id)).toEqual([a.id, b.id, c.id])
    const res = await reorder(editor, 'event-videos', String(c.id), String(a.id))
    expect(res instanceof Response && res.status).toBe(200)
    expect((await publicFind()).docs.map((d) => d.id)).toEqual([c.id, a.id, b.id])
  })
})
