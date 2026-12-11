/**
 * The Restaurant and Catering & Banquets sections hold their photos and videos (ADR-0052,
 * ADR-0062): REQ-066, REQ-067, REQ-114. Calls use overrideAccess: false with a real user (or
 * none, for the public), so the access rules in src/access are exercised.
 */
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import config from '@/payload.config'
import type { HomePage, Media, User } from '@/payload-types'
import { blockOf } from '@/lib/blocks'
import { V14_HOME_PAGE } from '@/seed/homePage'
import { movePhotosAndVideosIntoSections } from '@/seed/photosVideosInSections'
import sharp from 'sharp'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { TINY_MP4 } from './fixtures'
import { emptyHomePage } from './home-page.helper'

let payload: Payload
let n = 0
let editor: User
let a: Media
let b: Media
let clip: Media

type Video = { title?: string; video?: string | number; poster?: string | number }
type Content = { restaurant?: (string | number)[]; events?: (string | number)[]; videos?: Video[] }

const upload = (data: Buffer, mimetype: string, name: string) =>
  payload.create({
    collection: 'media',
    data: { alt: name },
    file: { data, mimetype, name, size: data.length },
    overrideAccess: true,
  })
const image = async () =>
  upload(
    await sharp({ create: { width: 4, height: 5, channels: 3, background: '#004547' } })
      .png()
      .toBuffer(),
    'image/png',
    `photo-${++n}.png`,
  )

const withContent = (c: Content) => {
  const p = structuredClone(V14_HOME_PAGE) as unknown as HomePage
  blockOf(p, 'restaurant')!.photos = (c.restaurant ?? []) as never
  blockOf(p, 'events')!.photos = (c.events ?? []) as never
  blockOf(p, 'events')!.videos = (c.videos ?? []) as never
  return p
}
const save = (user: User | null, c: Content, draft = false) =>
  payload.updateGlobal({
    slug: 'home-page',
    data: { ...withContent(c), _status: draft ? 'draft' : 'published' },
    draft,
    overrideAccess: false,
    user,
  })
const read = async (draft = false) => {
  const page = await payload.findGlobal({
    slug: 'home-page',
    draft,
    overrideAccess: false,
    user: draft ? editor : null, // the public only ever reads the published page
  })
  const alts = (photos?: unknown[] | null) => (photos ?? []).map((p) => (p as Media).alt)
  return {
    restaurant: alts(blockOf(page, 'restaurant')?.photos),
    events: alts(blockOf(page, 'events')?.photos),
    videos: (blockOf(page, 'events')?.videos ?? []).map((v) => v.title),
  }
}
const video = (title = 'Business Conference'): Video => ({ title, video: clip.id, poster: a.id })

const mongo = () =>
  (
    payload.db as unknown as {
      connection: {
        db: {
          collection: (n: string) => {
            insertMany: (d: object[]) => Promise<unknown>
            updateOne: (q: object, u: object) => Promise<unknown>
            drop: () => Promise<unknown>
          }
          listCollections: () => { toArray: () => Promise<{ name: string }[]> }
        }
      }
    }
  ).connection.db
const tables = async () => (await mongo().listCollections().toArray()).map((c) => c.name)
const OLD = [
  'gallery-photos',
  '_gallery-photos_versions',
  'gallery-categories',
  'event-videos',
  '_event-videos_versions',
]

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  for (const t of OLD) if ((await tables()).includes(t)) await mongo().collection(t).drop()
  await emptyHomePage(payload)
  for (const collection of ['media', 'users'] as const)
    await payload.db.deleteMany({ collection, where: {} })
  await payload.updateGlobal({
    slug: 'home-page',
    data: { ...withContent({}), _status: 'published' },
  })
  editor = (await payload.create({
    collection: 'users',
    data: {
      email: `pv${++n}@test.local`,
      password: 'test-password-123',
      role: 'editor',
    } as RequiredDataFromCollectionSlug<'users'>,
    overrideAccess: true,
  })) as User
  a = await image()
  b = await image()
  clip = await upload(TINY_MP4, 'video/mp4', `clip-${++n}.mp4`)
})

describe('REQ-114: each section holds its photos (Q257a)', () => {
  it('REQ-114: an editor sets each section’s photos in order; the public reads them', async () => {
    await save(editor, { restaurant: [b.id, a.id], events: [a.id] })
    expect(await read()).toMatchObject({ restaurant: [b.alt, a.alt], events: [a.alt] })
  })

  it('REQ-114: photos only: a video is refused in either section', async () => {
    await expect(save(editor, { restaurant: [clip.id] }), 'restaurant').rejects.toThrow()
    await expect(save(editor, { events: [clip.id] }), 'events').rejects.toThrow()
  })

  it('REQ-114: photos and videos are drafted and published with the Home page', async () => {
    await save(editor, { restaurant: [a.id] })
    await save(editor, { restaurant: [a.id, b.id], videos: [video()] }, true)
    expect(await read()).toEqual({ restaurant: [a.alt], events: [], videos: [] })
    expect(await read(true)).toMatchObject({
      restaurant: [a.alt, b.alt],
      videos: ['Business Conference'],
    })
  })

  it('REQ-114: the public cannot change them', async () => {
    await expect(save(null, { restaurant: [a.id] })).rejects.toThrow()
  })

  it('REQ-114: there are no Gallery photos, Gallery categories or Event videos lists any more', () => {
    const slugs = payload.config.collections.map((c) => c.slug)
    for (const gone of ['gallery-photos', 'gallery-categories', 'event-videos'])
      expect(slugs, gone).not.toContain(gone)
  })
})

describe('REQ-066: event videos, each a title, a video and a still image', () => {
  it('REQ-066: an editor adds videos in order; the public reads them', async () => {
    await save(editor, { videos: [video('Team Outing'), video('Birthday Celebration')] })
    expect((await read()).videos).toEqual(['Team Outing', 'Birthday Celebration'])
  })

  it('REQ-066: title, video and still image are all required (Q112a); the title is at most 60 characters', async () => {
    for (const [label, bad] of Object.entries({
      'no title': { video: clip.id, poster: a.id },
      'no video': { title: 'X', poster: a.id },
      'no still': { title: 'X', video: clip.id },
      'long title': video('x'.repeat(61)),
    }))
      await expect(save(editor, { videos: [bad] }), label).rejects.toThrow()
  })

  it('REQ-066: a video or still image in use cannot be deleted, even in an unpublished draft', async () => {
    const still = await image()
    await save(editor, { videos: [{ title: 'X', video: clip.id, poster: still.id }] }, true)
    for (const file of [clip, still])
      await expect(
        payload.delete({ collection: 'media', id: file.id, overrideAccess: false, user: editor }),
        file.alt,
      ).rejects.toThrow(/^Home page uses this file/)
  })

  it('REQ-066: no length field: the site reads it from the file (Q115a)', async () => {
    await save(editor, { videos: [video()] })
    const page = await payload.findGlobal({ slug: 'home-page', depth: 0 })
    const [stored] = blockOf(page, 'events')?.videos ?? []
    expect(Object.keys(stored).sort()).toEqual(['id', 'poster', 'title', 'video'])
  })
})

describe('REQ-067: the right kind of file in each place', () => {
  it('REQ-067: the video must be a video, and the still image an image', async () => {
    await expect(
      save(editor, { videos: [{ title: 'X', video: a.id, poster: a.id }] }),
    ).rejects.toThrow()
    await expect(
      save(editor, { videos: [{ title: 'X', video: clip.id, poster: clip.id }] }),
    ).rejects.toThrow()
  })
})

describe('REQ-114: the one-off move from the gallery and event video lists (Q257a)', () => {
  const RESTAURANT = '6b0000000000000000000001'
  const EVENTS = '6b0000000000000000000002'
  const dir = () => mkdtempSync(path.join(tmpdir(), 'pv-'))
  const old = async () => {
    await mongo()
      .collection('gallery-categories')
      .insertMany([
        { _id: RESTAURANT, name: 'The Restaurant' },
        { _id: EVENTS, name: 'Events' },
      ])
    const photo = (_order: string, photo: unknown, category: string, more = {}) => ({
      _order,
      photo,
      category,
      showOnHome: true,
      _status: 'published',
      ...more,
    })
    await mongo()
      .collection('gallery-photos')
      .insertMany([
        photo('a1', a.id, RESTAURANT),
        photo('a0', b.id, RESTAURANT),
        photo('a2', a.id, EVENTS),
        photo('a3', b.id, EVENTS, { showOnHome: false }), // not on the page
        photo('a4', b.id, EVENTS, { _status: 'draft' }), // never published
      ])
    await mongo()
      .collection('event-videos')
      .insertMany([
        { _order: 'a1', title: 'Second', video: clip.id, poster: a.id, _status: 'published' },
        { _order: 'a0', title: 'First', video: clip.id, poster: a.id, _status: 'published' },
        { _order: 'a2', title: 'Draft', video: clip.id, poster: a.id, _status: 'draft' },
      ])
    // The categories the two sections picked, as the old page stored them (REQ-090).
    for (const [blockType, category] of [
      ['restaurant', RESTAURANT],
      ['events', EVENTS],
    ])
      await mongo()
        .collection('globals')
        .updateOne(
          { globalType: 'home-page' },
          { $set: { 'sections.$[s].galleryCategory': category } },
          // @ts-expect-error: the third argument (arrayFilters) is MongoDB's own
          { arrayFilters: [{ 's.blockType': blockType }] },
        )
  }

  it('REQ-114: moves what the page showed, in order, keeps backups, then removes the old lists', async () => {
    await old()
    const r = await movePhotosAndVideosIntoSections(payload, dir())
    expect(r.moved).toEqual({ restaurantPhotos: 2, eventPhotos: 1, videos: 2 })
    expect(r.leftOut).toHaveLength(3)
    expect(r.removed.sort()).toEqual(['event-videos', 'gallery-categories', 'gallery-photos'])
    expect(await read()).toEqual({
      restaurant: [b.alt, a.alt],
      events: [a.alt],
      videos: ['First', 'Second'],
    })
    for (const file of r.backups) expect(existsSync(file), file).toBe(true)
    const photos = r.backups.find((f) => f.includes('gallery-photos'))!
    expect(JSON.parse(readFileSync(photos, 'utf8'))['gallery-photos']).toHaveLength(5)
    for (const t of OLD) expect(await tables(), t).not.toContain(t)
  })

  it('REQ-114: run again, it does nothing', async () => {
    await old()
    await movePhotosAndVideosIntoSections(payload, dir())
    expect(await movePhotosAndVideosIntoSections(payload)).toMatchObject({
      moved: { restaurantPhotos: 0, eventPhotos: 0, videos: 0 },
      removed: [],
    })
  })

  it('REQ-114: what a section already holds is kept; the old lists still go, after backups', async () => {
    await save(editor, { restaurant: [a.id], events: [b.id], videos: [video('Ours')] })
    await old()
    const r = await movePhotosAndVideosIntoSections(payload, dir())
    expect(r.moved).toEqual({ restaurantPhotos: 0, eventPhotos: 0, videos: 0 })
    expect(r.removed).toContain('gallery-photos')
    expect(r.removed).toContain('event-videos')
    expect(await read()).toEqual({ restaurant: [a.alt], events: [b.alt], videos: ['Ours'] })
  })

  it('REQ-114: with unpublished Home page changes, it waits and changes nothing', async () => {
    await old()
    await save(editor, { restaurant: [a.id] }, true)
    const r = await movePhotosAndVideosIntoSections(payload, dir())
    expect(r.waiting).toMatch(/unpublished changes/)
    expect(r.removed).toEqual([])
    expect(await read()).toEqual({ restaurant: [], events: [], videos: [] })
    expect(await tables()).toContain('gallery-photos')
  })

  it('REQ-114: with nothing the page showed and nothing in the sections, nothing is removed', async () => {
    await mongo()
      .collection('gallery-photos')
      .insertMany([{ _order: 'a0', photo: a.id, showOnHome: false, _status: 'published' }])
    await mongo()
      .collection('event-videos')
      .insertMany([{ _order: 'a0', title: 'D', video: clip.id, poster: a.id, _status: 'draft' }])
    const r = await movePhotosAndVideosIntoSections(payload, dir())
    expect(r.removed).toEqual([])
    expect(await tables()).toContain('gallery-photos')
    expect(await tables()).toContain('event-videos')
  })
})
