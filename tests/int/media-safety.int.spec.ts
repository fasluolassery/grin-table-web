/**
 * Keeping content safe (ADR-0047): REQ-054 to REQ-056.
 * Calls use overrideAccess: false with a real user, so the access rules are exercised too.
 */
import { MAX_IMAGE_BYTES, MAX_VIDEO_BYTES } from '@/fields/uploads'
import config from '@/payload.config'
import type { HomePage, Media, User } from '@/payload-types'
import { blockOf } from '@/lib/blocks'
import { V14_HOME_PAGE } from '@/seed/homePage'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { TINY_MP4 } from './fixtures'
import { emptyHomePage } from './home-page.helper'
import { type ListIds, resetLists } from './lists.helper'

let payload: Payload
let n = 0
let editor: User
let lists: ListIds
let png: Buffer

const password = 'test-password-123'

const newUser = (data: { role?: User['role'] }) =>
  payload.create({
    collection: 'users',
    data: {
      email: `safety${++n}@test.local`,
      password,
      ...data,
    } as RequiredDataFromCollectionSlug<'users'>,
    overrideAccess: true,
  })

/** Uploads as the editor. `size` can be set to test the limits without a huge file. */
const upload = (data: Buffer, mimetype: string, name: string, size = data.length) =>
  payload.create({
    collection: 'media',
    data: { alt: name },
    file: { data, mimetype, name, size },
    overrideAccess: false,
    user: editor,
  })

const image = () => upload(png, 'image/png', `img-${++n}.png`)

const remove = (media: Media) =>
  payload.delete({ collection: 'media', id: media.id, overrideAccess: false, user: editor })

const stillThere = async (media: Media) =>
  (await payload.count({ collection: 'media', where: { id: { equals: media.id } } })).totalDocs

/** REQ-113: the Team section's photos, published, or saved as an unpublished draft. */
const teamPhotos = (photos: Media[], draft = false) => {
  const page = structuredClone(V14_HOME_PAGE) as unknown as HomePage
  blockOf(page, 'team')!.photos = photos.map((p) => p.id)
  return payload.updateGlobal({
    slug: 'home-page',
    data: { ...page, _status: draft ? 'draft' : 'published' },
    draft,
  })
}

beforeAll(async () => {
  payload = await getPayload({ config: await config })
  png = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#004547' } })
    .png()
    .toBuffer()
})

beforeEach(async () => {
  for (const collection of ['media', 'users'] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  await emptyHomePage(payload)
  await teamPhotos([])
  await payload.updateGlobal({
    slug: 'site-details',
    data: { logo: { onLight: null, onDark: null } },
  })
  editor = await newUser({ role: 'editor' })
  lists = await resetLists(payload)
})

describe('REQ-054: a file in use cannot be deleted', () => {
  it('REQ-054: blocked while the Team section uses it; the message says who', async () => {
    const photo = await image()
    await teamPhotos([photo])
    await expect(remove(photo)).rejects.toThrow(
      'Home page uses this file. Remove it from there first.',
    )
    expect(await stillThere(photo)).toBe(1)
  })

  it('REQ-054: the message reads right for one or several users (Q262a, Q263a)', async () => {
    const file = await image()
    await payload.updateGlobal({ slug: 'site-details', data: { logo: { onDark: file.id } } })
    await expect(remove(file)).rejects.toThrow(
      'Site details use this file. Remove it from there first.',
    )
    await payload.updateGlobal({ slug: 'site-details', data: { logo: { onDark: null } } })
    for (const name of ['Instagram', 'Facebook'] as const) {
      await payload.update({
        collection: 'social-platforms',
        id: lists['social-platforms'][name],
        data: { icon: file.id },
      })
      await expect(remove(file)).rejects.toThrow(
        name === 'Instagram'
          ? '1 social platform uses this file. Remove it from there first.'
          : '2 social platforms use this file. Remove it from them first.',
      )
    }
    const listing = Object.values(lists['branch-link-platforms'])[0]
    await payload.update({
      collection: 'branch-link-platforms',
      id: listing,
      data: { icon: file.id },
    })
    await expect(remove(file)).rejects.toThrow('1 listing platform and 2 social platforms use')
  })

  it('REQ-054: counts every kind of use, including platform icons and Site details', async () => {
    const file = await image()
    await teamPhotos([file])
    await payload.update({
      collection: 'social-platforms',
      id: lists['social-platforms'].Instagram,
      data: { icon: file.id },
    })
    await payload.updateGlobal({ slug: 'site-details', data: { logo: { onDark: file.id } } })
    await expect(remove(file)).rejects.toThrow(
      '1 social platform, Site details and Home page use this file. Remove it from them first.',
    )
  })

  it('REQ-054: an unpublished edit that uses the file also blocks the delete', async () => {
    const photo = await image()
    const other = await image()
    await teamPhotos([other])
    await teamPhotos([photo], true)
    await expect(remove(photo)).rejects.toThrow('Home page uses this file.')
  })

  it('REQ-054: a file nothing uses can be deleted, and so can one after it is removed', async () => {
    const unused = await image()
    await remove(unused)
    expect(await stillThere(unused)).toBe(0)

    const photo = await image()
    const other = await image()
    await teamPhotos([photo])
    await teamPhotos([other])
    await remove(photo)
    expect(await stillThere(photo)).toBe(0)
  })
})

describe('REQ-055: what Media accepts', () => {
  it('REQ-055: images (JPEG, PNG, WebP, AVIF, GIF, SVG) and videos (MP4) are accepted', async () => {
    const solid = sharp({ create: { width: 2, height: 2, channels: 3, background: '#004547' } })
    await upload(await solid.clone().jpeg().toBuffer(), 'image/jpeg', `a-${++n}.jpg`)
    await upload(await solid.clone().webp().toBuffer(), 'image/webp', `a-${++n}.webp`)
    await upload(await solid.clone().avif().toBuffer(), 'image/avif', `a-${++n}.avif`)
    await upload(await solid.clone().gif().toBuffer(), 'image/gif', `a-${++n}.gif`)
    await upload(png, 'image/png', `a-${++n}.png`)
    await upload(
      Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"/>'),
      'image/svg+xml',
      `a-${++n}.svg`,
    )
    await upload(TINY_MP4, 'video/mp4', `a-${++n}.mp4`)
    expect(payload.collections.media.config.upload.mimeTypes).toEqual([
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
      'image/gif',
      'image/svg+xml',
      'video/mp4',
      'video/webm',
    ])
  })

  it('REQ-055: other files are refused, even when named like an image', async () => {
    await expect(upload(Buffer.from('hello'), 'text/plain', `notes-${++n}.txt`)).rejects.toThrow()
    await expect(
      upload(Buffer.from('%PDF-1.4 not an image'), 'image/png', `fake-${++n}.png`),
    ).rejects.toThrow()
  })

  it('REQ-055: images over 10 MB and videos over 100 MB are refused, with the sizes in the message', async () => {
    await expect(upload(png, 'image/png', `big-${++n}.png`, MAX_IMAGE_BYTES + 1)).rejects.toThrow(
      'Images can be at most 10.0 MB; this file is 10.0 MB.',
    )
    await expect(
      upload(TINY_MP4, 'video/mp4', `big-${++n}.mp4`, MAX_VIDEO_BYTES + 5 * 1024 * 1024),
    ).rejects.toThrow('Videos can be at most 100.0 MB; this file is 105.0 MB.')
    // Exactly at the limit is fine.
    await upload(png, 'image/png', `ok-${++n}.png`, MAX_IMAGE_BYTES)
    // Anything larger than the biggest allowed file is stopped before it is read.
    expect(payload.config.upload.limits?.fileSize).toBe(MAX_VIDEO_BYTES)
  })
})

describe('REQ-056: SVG files are cleaned on upload', () => {
  it('REQ-056: scripts and event handlers are removed; the drawing stays', async () => {
    const dirty = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" onload="alert(1)">' +
        '<script>alert(2)</script><circle cx="12" cy="12" r="10" fill="#004547"/></svg>',
    )
    const media = await upload(dirty, 'image/svg+xml', `logo-${++n}.svg`)
    const dir = payload.collections.media.config.upload.staticDir
    const saved = readFileSync(path.resolve(dir ?? 'media', media.filename!), 'utf8')
    expect(saved).not.toMatch(/script|onload|alert/i)
    expect(saved).toContain('<circle')
    expect(media.filesize).toBe(Buffer.byteLength(saved))
  })
})
