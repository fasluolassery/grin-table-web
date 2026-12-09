/**
 * Keeping content safe (ADR-0047): REQ-054 to REQ-057.
 * Calls use overrideAccess: false with a real user, so the access rules are exercised too.
 */
import { MAX_IMAGE_BYTES, MAX_VIDEO_BYTES } from '@/fields/uploads'
import config from '@/payload.config'
import type { Media, Post, User } from '@/payload-types'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { TINY_MP4 } from './fixtures'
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

const text = (t: string) => ({
  type: 'text',
  text: t,
  detail: 0,
  format: 0,
  mode: 'normal',
  style: '',
  version: 1,
})
const block = (type: string, children: unknown[], extra: Record<string, unknown> = {}) => ({
  type,
  children,
  direction: 'ltr',
  format: '',
  indent: 0,
  version: 1,
  ...extra,
})
const inlineImage = (media: Media) => ({
  type: 'upload',
  relationTo: 'media',
  value: media.id,
  fields: null,
  format: '',
  version: 3,
  id: `node${++n}`,
})
const body = (...children: unknown[]) =>
  ({
    root: block('root', [block('paragraph', [text('Hello.')], { textFormat: 0 }), ...children]),
  }) as unknown as Post['body']

const post = async (data: Partial<Post> & { coverImage: string }, draft = false) => {
  const category = await payload.create({
    collection: 'blog-categories',
    data: { name: `Cat ${++n}` },
  })
  return payload.create({
    collection: 'posts',
    data: {
      title: `Post ${++n}`,
      summary: 'A short summary.',
      body: body(),
      category: category.id,
      _status: draft ? 'draft' : 'published',
      ...data,
    } as RequiredDataFromCollectionSlug<'posts'>,
    draft,
  })
}

const member = (photo: Media) =>
  payload.create({
    collection: 'team-members',
    data: { name: `Member ${++n}`, role: 'Cook', photo: photo.id, team: lists.teams.Kitchen },
  })

beforeAll(async () => {
  payload = await getPayload({ config: await config })
  png = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#004547' } })
    .png()
    .toBuffer()
})

beforeEach(async () => {
  for (const collection of [
    'posts',
    'blog-categories',
    'team-members',
    'banquet-spaces',
    'catering-services',
    'media',
    'users',
  ] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  for (const collection of ['posts', 'team-members', 'catering-services'] as const) {
    await payload.db.deleteVersions({ collection, where: {} })
  }
  await payload.updateGlobal({
    slug: 'site-details',
    data: { logo: { onLight: null, onDark: null } },
  })
  editor = await newUser({ role: 'editor' })
  lists = await resetLists(payload)
})

describe('REQ-054: a file in use cannot be deleted', () => {
  it('REQ-054: blocked while a team member uses it; the message says who', async () => {
    const photo = await image()
    await member(photo)
    await expect(remove(photo)).rejects.toThrow(
      '1 team member uses this file. Remove it from them first.',
    )
    expect(await stillThere(photo)).toBe(1)
  })

  it('REQ-054: counts every kind of use, including images inside post text and Site details', async () => {
    const file = await image()
    const cover = await image()
    await payload.create({
      collection: 'banquet-spaces',
      data: {
        name: 'Board Room',
        type: lists['space-types']['Board room'],
        capacity: 24,
        photos: [cover.id, file.id],
        _status: 'published',
      },
    })
    await post({ coverImage: file.id })
    await post({ coverImage: cover.id, body: body(inlineImage(file)) })
    await payload.updateGlobal({ slug: 'site-details', data: { logo: { onDark: file.id } } })
    await expect(remove(file)).rejects.toThrow(
      '1 banquet space, 2 posts and Site details use this file. Remove it from them first.',
    )
  })

  it('REQ-054: an unpublished edit that uses the file also blocks the delete', async () => {
    const photo = await image()
    const service = await payload.create({
      collection: 'catering-services',
      data: { name: 'Weddings', description: 'Food for weddings.', _status: 'published' },
    })
    await payload.update({
      collection: 'catering-services',
      id: service.id,
      data: { photo: photo.id, _status: 'draft' },
      draft: true,
    })
    await expect(remove(photo)).rejects.toThrow('1 catering service uses this file.')
  })

  it('REQ-054: a file nothing uses can be deleted, and so can one after it is removed', async () => {
    const unused = await image()
    await remove(unused)
    expect(await stillThere(unused)).toBe(0)

    const photo = await image()
    const other = await image()
    const m = await member(photo)
    await payload.update({ collection: 'team-members', id: m.id, data: { photo: other.id } })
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

describe('REQ-057: deleting a team member who wrote posts', () => {
  it('REQ-057: the posts stay, without an author, live and newest draft alike', async () => {
    const author = await member(await image())
    const cover = await image()
    const live = await post({ coverImage: cover.id, author: author.id })
    const withDraft = await post({ coverImage: cover.id })
    await payload.update({
      collection: 'posts',
      id: withDraft.id,
      data: { author: author.id, _status: 'draft' },
      draft: true,
    })

    await payload.delete({
      collection: 'team-members',
      id: author.id,
      overrideAccess: false,
      user: editor,
    })

    const again = await payload.findByID({ collection: 'posts', id: live.id, depth: 0 })
    expect(again._status).toBe('published')
    expect(again.author ?? null).toBeNull()
    const draft = await payload.findByID({
      collection: 'posts',
      id: withDraft.id,
      depth: 0,
      draft: true,
    })
    expect(draft.author ?? null).toBeNull()
    // Saving the post again works: nothing points at the deleted member.
    await payload.update({
      collection: 'posts',
      id: live.id,
      data: { title: 'Edited' },
      overrideAccess: false,
      user: editor,
    })
  })
})
