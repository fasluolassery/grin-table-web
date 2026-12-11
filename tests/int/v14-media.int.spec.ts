/**
 * Importing v14's photos and videos (ADR-0055): REQ-073; the home page's photo sections: REQ-090.
 * Uses a tiny stand-in for Jafer's folder, with the same shape as the real list.
 */
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import config from '@/payload.config'
import type { Media } from '@/payload-types'
import { importV14Media } from '@/seed/importV14Media'
import { seedHomePage } from '@/seed/homePage'
import { blockOf } from '@/lib/blocks'
import { V14_MEDIA } from '@/seed/v14Media'
import sharp from 'sharp'
import { getPayload, type Payload } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { TINY_MP4 } from './fixtures'

/** REQ-097: a section block of one kind, from a page or from v15's words. */
const of = <B extends { blockType: string }, T extends B['blockType']>(
  p: { sections?: B[] | null },
  type: T,
) => blockOf(p, type)!

let payload: Payload
let dir: string

const img = (file: string, alt: string) => ({ file, alt })
const SAMPLE = {
  hero: img('img/hero.webp', 'The entrance at dusk'),
  kitchen: {
    video: img('video/kitchen.mp4', 'The open kitchen'),
    still: img('video/kitchen-poster.webp', 'The open kitchen (still)'),
  },
  dishes: [
    { name: 'Fish Moilee', ...img('img/dishes/a.webp', 'Fish Moilee in a bowl') },
    { name: 'Prawns Kunafa', ...img('img/dishes/b.webp', 'Prawns Kunafa on a plate') },
  ],
  restaurant: [img('img/restaurant/a.webp', 'The dining hall')],
  events: [img('img/catering/a.webp', 'A banquet stage')],
  eventVideos: [
    {
      title: 'Team Outing',
      video: img('video/outing.mp4', 'Team Outing video'),
      still: img('video/outing-poster.webp', 'Team Outing (still)'),
    },
  ],
  team: [img('img/team/a.webp', 'A cook at the stove')],
} as unknown as typeof V14_MEDIA

const empty = async () => {
  for (const collection of [
    'gallery-photos',
    'gallery-categories',
    'event-videos',
    'media',
  ] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  await payload.db.deleteVersions({ globalSlug: 'home-page', where: {} })
  const { globals } = payload.db as unknown as {
    globals: { deleteMany: (q: object) => Promise<unknown> }
  }
  await globals.deleteMany({ globalType: 'home-page' })
}

const categories = async () => {
  for (const name of ['The Restaurant', 'Events']) {
    await payload.create({ collection: 'gallery-categories', data: { name } })
  }
}

beforeAll(async () => {
  payload = await getPayload({ config: await config })
  dir = mkdtempSync(path.join(tmpdir(), 'v14-'))
  const webp = await sharp({
    create: { width: 10, height: 12, channels: 3, background: '#004547' },
  })
    .webp()
    .toBuffer()
  const files = [
    SAMPLE.hero,
    SAMPLE.kitchen.video,
    SAMPLE.kitchen.still,
    ...SAMPLE.dishes,
    ...SAMPLE.restaurant,
    ...SAMPLE.events,
    ...SAMPLE.eventVideos.flatMap((v) => [v.video, v.still]),
    ...SAMPLE.team,
  ]
  for (const { file } of files) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })
    writeFileSync(path.join(dir, file), file.endsWith('.mp4') ? TINY_MP4 : webp)
  }
})

beforeEach(empty)

describe("REQ-073: importing v14's photos and videos", () => {
  it('REQ-073: the list holds every v14 photo and video, each with its description', () => {
    expect(V14_MEDIA.dishes).toHaveLength(37)
    expect(V14_MEDIA.restaurant).toHaveLength(6)
    expect(V14_MEDIA.events).toHaveLength(5)
    expect(V14_MEDIA.eventVideos.map((v) => v.title)).toEqual([
      'Business Conference',
      'Birthday Celebration',
      'Team Outing',
    ])
    expect(V14_MEDIA.team).toHaveLength(12)
    const all = [
      V14_MEDIA.hero,
      V14_MEDIA.kitchen.video,
      V14_MEDIA.kitchen.still,
      ...V14_MEDIA.dishes,
      ...V14_MEDIA.restaurant,
      ...V14_MEDIA.events,
      ...V14_MEDIA.eventVideos.flatMap((v) => [v.video, v.still]),
      ...V14_MEDIA.team,
    ]
    for (const f of all) expect(f.alt.trim(), f.file).not.toBe('')
    expect(new Set(V14_MEDIA.dishes.map((d) => d.name)).size).toBe(37)
  })

  it('REQ-073: fills an empty CMS: dishes, gallery, team, event videos, hero and kitchen video', async () => {
    await categories()
    await seedHomePage(payload)
    expect(await importV14Media(payload, dir, SAMPLE)).toEqual({
      dishes: 'added',
      gallery: 'added',
      team: 'added',
      eventVideos: 'added',
      hero: 'added',
      kitchen: 'added',
    })
    const dishes = of(await payload.findGlobal({ slug: 'home-page' }), 'dishes').dishes ?? []
    expect(dishes.map((d) => d.name)).toEqual(['Fish Moilee', 'Prawns Kunafa'])
    expect((dishes[0].photo as Media).alt).toBe('Fish Moilee in a bowl')

    const photos = await payload.find({ collection: 'gallery-photos', sort: '_order' })
    expect(photos.docs.map((p) => (p.category as { name: string }).name)).toEqual([
      'The Restaurant',
      'Events',
    ])
    expect(of(await payload.findGlobal({ slug: 'home-page' }), 'team').photos).toHaveLength(1)

    const [video] = (await payload.find({ collection: 'event-videos' })).docs
    expect(video.title).toBe('Team Outing')
    expect((video.video as Media).mimeType).toBe('video/mp4')
    expect((video.poster as Media).alt).toBe('Team Outing (still)')

    const page = await payload.findGlobal({ slug: 'home-page' })
    expect((page.hero?.media as Media).alt).toBe('The entrance at dusk')
    expect((of(page, 'restaurant').video as Media).mimeType).toBe('video/mp4')
    expect((of(page, 'restaurant').still as Media).alt).toBe('The open kitchen (still)')
    // The page's words are kept.
    expect(page.hero?.headline).toBe('Every meal is a memory.')
  })

  it('REQ-073: running it again adds nothing', async () => {
    await categories()
    await seedHomePage(payload)
    await importV14Media(payload, dir, SAMPLE)
    const files = (await payload.count({ collection: 'media' })).totalDocs
    expect(Object.values(await importV14Media(payload, dir, SAMPLE))).toEqual(
      Array(6).fill('skipped'),
    )
    expect((await payload.count({ collection: 'media' })).totalDocs).toBe(files)
  })

  it('REQ-073: a part an editor already filled is left alone', async () => {
    await categories()
    await seedHomePage(payload)
    const photo = await payload.create({
      collection: 'media',
      data: { alt: 'Our own photo' },
      filePath: path.join(dir, SAMPLE.dishes[0].file),
    })
    const page = await payload.findGlobal({ slug: 'home-page', depth: 0 })
    of(page, 'dishes').dishes = [{ name: 'Our own dish', photo: photo.id }]
    await payload.updateGlobal({
      slug: 'home-page',
      data: { sections: page.sections, _status: 'published' },
    })
    const result = await importV14Media(payload, dir, SAMPLE)
    expect(result.dishes).toBe('skipped')
    expect(result.team).toBe('added')
    const after = of(await payload.findGlobal({ slug: 'home-page' }), 'dishes').dishes ?? []
    expect(after.map((d) => d.name)).toEqual(['Our own dish'])
  })

  it('REQ-073: without the gallery categories or the home page text, those parts wait', async () => {
    const result = await importV14Media(payload, dir, SAMPLE)
    expect(result.gallery).toBe('no categories')
    expect(result.hero).toBe('no home page text')
    expect(result.kitchen).toBe('no home page text')
    expect(result.dishes).toBe('no home page text')
    expect(result.team).toBe('no home page text')
    expect((await payload.count({ collection: 'gallery-photos' })).totalDocs).toBe(0)
  })
})

describe('REQ-090: the import points the sections at v14’s photos', () => {
  it('REQ-090: its photos are ticked for the home page, and the two pickers are set', async () => {
    await categories()
    await seedHomePage(payload)
    await importV14Media(payload, dir, SAMPLE)
    const photos = await payload.find({ collection: 'gallery-photos' })
    expect(photos.docs.every((p) => p.showOnHome)).toBe(true)
    const page = await payload.findGlobal({ slug: 'home-page' })
    expect((of(page, 'restaurant').galleryCategory as { name: string }).name).toBe('The Restaurant')
    expect((of(page, 'events').galleryCategory as { name: string }).name).toBe('Events')
  })

  it('REQ-090: a category the home page uses cannot be deleted', async () => {
    await categories()
    await seedHomePage(payload)
    await importV14Media(payload, dir, SAMPLE)
    await payload.db.deleteMany({ collection: 'gallery-photos', where: {} })
    const { docs } = await payload.find({
      collection: 'gallery-categories',
      where: { name: { equals: 'Events' } },
    })
    await expect(
      payload.delete({ collection: 'gallery-categories', id: docs[0].id }),
    ).rejects.toThrow('Home page')
  })
})
