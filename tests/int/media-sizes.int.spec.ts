/**
 * Smaller copies of every photo (ADR-0057): REQ-076.
 */
import config from '@/payload.config'
import type { Media } from '@/payload-types'
import { addImageSizes } from '@/seed/addImageSizes'
import { srcSet } from '@/site/images'
import sharp from 'sharp'
import { getPayload, type Payload } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { TINY_MP4 } from './fixtures'

let payload: Payload
let n = 0

const upload = (data: Buffer, mimetype: string, ext: string) =>
  payload.create({
    collection: 'media',
    data: { alt: 'A photo' },
    file: { data, mimetype, name: `size-${++n}.${ext}`, size: data.length },
  })

const jpeg = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: '#FF634A' } })
    .jpeg()
    .toBuffer()

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  await payload.db.deleteMany({ collection: 'media', where: {} })
})

describe('REQ-076: smaller copies of every photo, at the widths v14 serves', () => {
  it('REQ-076: a large photo gets 560 and 1000 pixel wide WebP copies, same shape', async () => {
    const photo: Media = await upload(await jpeg(2000, 2500), 'image/jpeg', 'jpg')
    expect(photo.sizes?.w1600).toMatchObject({ width: 1600, height: 2000, mimeType: 'image/webp' })
    expect(photo.sizes?.w560).toMatchObject({ width: 560, height: 700, mimeType: 'image/webp' })
    expect(photo.sizes?.w1000).toMatchObject({ width: 1000, height: 1250, mimeType: 'image/webp' })
    expect(photo.sizes?.w560?.url).toMatch(/\.webp$/)
    // The original is kept as uploaded.
    expect([photo.width, photo.height, photo.mimeType]).toEqual([2000, 2500, 'image/jpeg'])
  })

  it('REQ-076: no copy is made wider than the original', async () => {
    const photo: Media = await upload(await jpeg(800, 1000), 'image/jpeg', 'jpg')
    expect(photo.sizes?.w560?.width).toBe(560)
    expect(photo.sizes?.w1000?.url ?? null).toBeNull()
    expect(photo.sizes?.w1600?.url ?? null).toBeNull()
  })

  it('REQ-076: videos and SVG logos get no copies', async () => {
    const clip: Media = await upload(TINY_MP4, 'video/mp4', 'mp4')
    const svg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200"><rect width="1200" height="1200"/></svg>',
    )
    const logo: Media = await upload(svg, 'image/svg+xml', 'svg')
    for (const file of [clip, logo]) {
      expect(file.sizes?.w560?.url ?? null, file.mimeType ?? '').toBeNull()
    }
  })
})

describe('REQ-076: photos uploaded before the copies existed', () => {
  it('REQ-076: a one-off command makes their copies, keeping the file and its details', async () => {
    const photo: Media = await upload(await jpeg(1200, 1500), 'image/jpeg', 'jpg')
    // As it was before ADR-0057: no copies.
    await payload.db.updateOne({ collection: 'media', id: photo.id, data: { sizes: {} } })
    await payload.update({ collection: 'media', id: photo.id, data: { focalX: 30 } })
    expect(await addImageSizes(payload)).toEqual({ added: 1, checked: 1 })
    const after = await payload.findByID({ collection: 'media', id: photo.id })
    expect(after.sizes?.w560?.width).toBe(560)
    expect(after.sizes?.w1000?.width).toBe(1000)
    expect([after.filename, after.alt, after.focalX]).toEqual([photo.filename, 'A photo', 30])
    // Running it again changes nothing.
    expect((await addImageSizes(payload)).added).toBe(0)
  })

  it('REQ-107: a size added later (1600) is made for photos wide enough, and only once', async () => {
    const wide: Media = await upload(await jpeg(2000, 1333), 'image/jpeg', 'jpg')
    const narrow: Media = await upload(await jpeg(1200, 800), 'image/jpeg', 'jpg')
    // As before Q234a: the 560 and 1000 copies, no 1600.
    const { w1600: _, ...older } = wide.sizes!
    await payload.db.updateOne({ collection: 'media', id: wide.id, data: { sizes: older } })
    expect((await addImageSizes(payload)).added).toBe(1)
    const after = await payload.findByID({ collection: 'media', id: wide.id })
    expect(after.sizes?.w1600?.width).toBe(1600)
    expect(
      (await payload.findByID({ collection: 'media', id: narrow.id })).sizes?.w1600?.url ?? null,
    ).toBeNull()
    expect((await addImageSizes(payload)).added).toBe(0)
  })
})

describe('REQ-107: the browser can pick the 1600 copy (Q234a)', () => {
  it('REQ-107: srcset lists every copy, then the original', async () => {
    const photo: Media = await upload(await jpeg(2400, 1600), 'image/jpeg', 'jpg')
    const widths = srcSet(photo)!
      .split(', ')
      .map((s) => s.split(' ')[1])
    expect(widths).toEqual(['560w', '1000w', '1600w', '2400w'])
  })

  it('REQ-118: a cap leaves out wider copies and the original (Q273a: the hero on phones)', async () => {
    const photo: Media = await upload(await jpeg(2400, 1600), 'image/jpeg', 'jpg')
    const widths = srcSet(photo, 1600)!
      .split(', ')
      .map((s) => s.split(' ')[1])
    expect(widths).toEqual(['560w', '1000w', '1600w'])
  })
})
