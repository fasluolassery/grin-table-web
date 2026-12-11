/**
 * The team photos, held by their section (ADR-0033, ADR-0060, ADR-0062): REQ-017, REQ-113.
 * Calls use overrideAccess: false with a real user (or none, for the public),
 * so the access rules in src/access are exercised.
 */
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import config from '@/payload.config'
import type { HomePage, Media, User } from '@/payload-types'
import { blockOf } from '@/lib/blocks'
import { V14_HOME_PAGE } from '@/seed/homePage'
import { moveTeamIntoSection } from '@/seed/teamInSection'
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
    `team-${++n}.png`,
  )

/** The v14 page with these photos in its Team section. */
const withPhotos = (photos: (string | number)[]) => {
  const p = structuredClone(V14_HOME_PAGE) as unknown as HomePage
  blockOf(p, 'team')!.photos = photos as never
  return p
}
const save = (user: User | null, photos: (string | number)[], draft = false) =>
  payload.updateGlobal({
    slug: 'home-page',
    data: { ...withPhotos(photos), _status: draft ? 'draft' : 'published' },
    draft,
    overrideAccess: false,
    user,
  })
const photosOf = async (draft = false) =>
  (
    blockOf(
      await payload.findGlobal({
        slug: 'home-page',
        draft,
        overrideAccess: false,
        user: draft ? editor : null, // the public only ever reads the published page
      }),
      'team',
    )?.photos ?? []
  ).map((p) => (p as Media).alt)

const mongo = () =>
  (
    payload.db as unknown as {
      connection: {
        db: {
          collection: (n: string) => {
            insertMany: (d: object[]) => Promise<unknown>
            deleteMany: (q: object) => Promise<unknown>
            drop: () => Promise<unknown>
          }
          listCollections: () => { toArray: () => Promise<{ name: string }[]> }
        }
      }
    }
  ).connection.db
const tables = async () => (await mongo().listCollections().toArray()).map((c) => c.name)

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  for (const t of ['team-members', '_team-members_versions'])
    if ((await tables()).includes(t)) await mongo().collection(t).drop()
  await emptyHomePage(payload)
  await payload.updateGlobal({
    slug: 'home-page',
    data: { ...withPhotos([]), _status: 'published' },
  })
  for (const collection of ['media', 'users'] as const)
    await payload.db.deleteMany({ collection, where: {} })
  editor = (await payload.create({
    collection: 'users',
    data: {
      email: `team${++n}@test.local`,
      password: 'test-password-123',
      role: 'editor',
    } as RequiredDataFromCollectionSlug<'users'>,
    overrideAccess: true,
  })) as User
  a = await image()
  b = await image()
})

describe('REQ-017: the team is a set of photos, and who manages them', () => {
  it('REQ-017: an editor sets the photos in order; the public reads them', async () => {
    await save(editor, [b.id, a.id])
    expect(await photosOf()).toEqual([b.alt, a.alt])
  })

  it('REQ-017: photos only: a video is refused', async () => {
    const clip = await upload(TINY_MP4, 'video/mp4', `v-${++n}.mp4`)
    await expect(save(editor, [clip.id])).rejects.toThrow()
  })

  it('REQ-017: the public cannot change them', async () => {
    await expect(save(null, [a.id])).rejects.toThrow()
  })
})

describe('REQ-113: the section holds its photos (Q257a)', () => {
  it('REQ-113: photos are drafted and published with the Home page', async () => {
    await save(editor, [a.id])
    await save(editor, [a.id, b.id], true)
    expect(await photosOf()).toEqual([a.alt])
    expect(await photosOf(true)).toEqual([a.alt, b.alt])
  })

  it('REQ-113: there is no Team Members list any more', () => {
    expect(payload.config.collections.map((c) => c.slug)).not.toContain('team-members')
  })
})

describe('REQ-113: the one-off move from Team Members (Q257a)', () => {
  const old = () => [
    { _order: 'a1', photo: b.id, _status: 'published' },
    { _order: 'a0', photo: a.id, _status: 'published' },
    { _order: 'a2', photo: a.id, _status: 'draft' },
  ]
  const dir = () => mkdtempSync(path.join(tmpdir(), 'team-'))

  it('REQ-113: moves the published photos in order, keeps a backup, then removes the old records', async () => {
    await mongo().collection('team-members').insertMany(old())
    await mongo()
      .collection('_team-members_versions')
      .insertMany([{ parent: 'x', version: {} }])
    const r = await moveTeamIntoSection(payload, dir())
    expect(r).toMatchObject({
      moved: 2,
      leftOut: [`photo ${a.id}`],
      waiting: null,
      removed: ['team-members', '_team-members_versions'],
    })
    expect(await photosOf()).toEqual([a.alt, b.alt])
    expect(existsSync(r.backup!)).toBe(true)
    expect(JSON.parse(readFileSync(r.backup!, 'utf8'))['team-members']).toHaveLength(3)
    expect(await tables()).not.toContain('team-members')
  })

  it('REQ-113: run again, it does nothing', async () => {
    await mongo().collection('team-members').insertMany(old())
    await moveTeamIntoSection(payload, dir())
    expect(await moveTeamIntoSection(payload)).toMatchObject({ moved: 0, removed: [] })
  })

  it('REQ-113: photos already in the section are kept; the old records still go, after a backup', async () => {
    await save(editor, [b.id])
    await mongo().collection('team-members').insertMany(old())
    const r = await moveTeamIntoSection(payload, dir())
    expect(r.moved).toBe(0)
    expect(r.removed).toEqual(['team-members'])
    expect(await photosOf()).toEqual([b.alt])
  })

  it('REQ-113: with unpublished Home page changes, it waits and changes nothing', async () => {
    await save(editor, [b.id], true)
    await mongo().collection('team-members').insertMany(old())
    const r = await moveTeamIntoSection(payload, dir())
    expect(r.waiting).toMatch(/unpublished changes/)
    expect(r.removed).toEqual([])
    expect(await photosOf()).toEqual([])
    expect(await tables()).toContain('team-members')
  })

  it('REQ-113: an empty old list is removed even while the section is empty', async () => {
    await mongo()
      .collection('team-members')
      .insertMany([{ _order: 'a0' }])
    await mongo().collection('team-members').deleteMany({}) // the list exists, with nothing in it
    const r = await moveTeamIntoSection(payload, dir())
    expect(r.removed).toEqual(['team-members'])
    expect(await photosOf()).toEqual([])
  })

  it('REQ-113: with nothing published to move and none in the section, nothing is removed', async () => {
    await mongo()
      .collection('team-members')
      .insertMany([{ _order: 'a0', photo: a.id, _status: 'draft' }])
    const r = await moveTeamIntoSection(payload, dir())
    expect(r.removed).toEqual([])
    expect(await tables()).toContain('team-members')
  })
})
