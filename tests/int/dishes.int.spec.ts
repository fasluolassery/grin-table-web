/**
 * Signature dishes, held by their section (ADR-0051, ADR-0062): REQ-064, REQ-065, REQ-112.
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
import { moveDishesIntoSection } from '@/seed/dishesInSection'
import sharp from 'sharp'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { TINY_MP4 } from './fixtures'
import { emptyHomePage } from './home-page.helper'

let payload: Payload
let n = 0
let editor: User
let image: Media

type Dish = { name?: string; photo?: number | string }

const upload = (data: Buffer, mimetype: string, name: string) =>
  payload.create({
    collection: 'media',
    data: { alt: name },
    file: { data, mimetype, name, size: data.length },
    overrideAccess: true,
  })

/** The v14 page with these dishes in its Signature dishes section. */
const withDishes = (dishes: Dish[]) => {
  const p = structuredClone(V14_HOME_PAGE) as unknown as HomePage
  blockOf(p, 'dishes')!.dishes = dishes as never
  return p
}
const save = (user: User | null, dishes: Dish[], draft = false) =>
  payload.updateGlobal({
    slug: 'home-page',
    data: { ...withDishes(dishes), _status: draft ? 'draft' : 'published' },
    draft,
    overrideAccess: false,
    user,
  })
const dishesOf = async (draft = false) =>
  blockOf(
    await payload.findGlobal({
      slug: 'home-page',
      draft,
      overrideAccess: false,
      user: draft ? editor : null, // the public only ever reads the published page
    }),
    'dishes',
  )?.dishes ?? []
const dish = (name = 'Mandi Platter'): Dish => ({ name, photo: image.id })

const mongo = () =>
  (
    payload.db as unknown as {
      connection: {
        db: {
          collection: (n: string) => {
            insertMany: (d: object[]) => Promise<unknown>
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
  for (const t of ['signature-dishes', '_signature-dishes_versions'])
    if ((await tables()).includes(t)) await mongo().collection(t).drop()
  await emptyHomePage(payload)
  await payload.updateGlobal({
    slug: 'home-page',
    data: { ...withDishes([]), _status: 'published' },
  })
  for (const collection of ['media', 'users'] as const)
    await payload.db.deleteMany({ collection, where: {} })
  editor = (await payload.create({
    collection: 'users',
    data: {
      email: `dish${++n}@test.local`,
      password: 'test-password-123',
      role: 'editor',
    } as RequiredDataFromCollectionSlug<'users'>,
    overrideAccess: true,
  })) as User
  // A landscape photo: any shape is accepted (Q109a).
  const wide = await sharp({ create: { width: 16, height: 9, channels: 3, background: '#FF634A' } })
    .png()
    .toBuffer()
  image = await upload(wide, 'image/png', `dish-${++n}.png`)
})

describe('REQ-064: signature dishes, each a name and a photo', () => {
  it('REQ-064: an editor adds dishes in order; the public reads them', async () => {
    await save(editor, [dish('Fish Moilee'), dish('Prawns Kunafa')])
    const seen = await dishesOf()
    expect(seen.map((d) => d.name)).toEqual(['Fish Moilee', 'Prawns Kunafa'])
    expect((seen[0].photo as Media).id).toBe(image.id)
  })

  it('REQ-064: name and photo are both required; the name is at most 60 characters', async () => {
    for (const [label, bad] of Object.entries({
      'no name': { photo: image.id },
      'no photo': { name: 'Mandi Platter' },
      'long name': dish('x'.repeat(61)),
    }))
      await expect(save(editor, [bad]), label).rejects.toThrow()
  })

  it('REQ-064: only the name and photo are stored (Q114a)', async () => {
    await save(editor, [dish()])
    const [stored] = await dishesOf()
    expect(Object.keys(stored).sort()).toEqual(['id', 'name', 'photo'])
  })

  it('REQ-064: the public cannot change them', async () => {
    await expect(save(null, [dish()])).rejects.toThrow()
  })

  it('REQ-064: a photo a dish uses cannot be deleted, even in an unpublished draft', async () => {
    await save(editor, [dish()], true)
    await expect(
      payload.delete({ collection: 'media', id: image.id, overrideAccess: false, user: editor }),
    ).rejects.toThrow(/^Home page uses this file/)
  })
})

describe('REQ-065: dish photos are images of any shape, cropped around a focus point', () => {
  it('REQ-065: a video is refused', async () => {
    const clip = await upload(TINY_MP4, 'video/mp4', `v-${++n}.mp4`)
    await expect(save(editor, [{ name: 'Clip', photo: clip.id }])).rejects.toThrow()
  })

  it('REQ-065: a landscape photo is accepted, and the photo keeps a focus point', async () => {
    await save(editor, [dish()])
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

describe('REQ-112: the section holds its dishes (Q257a)', () => {
  it('REQ-112: dishes are drafted and published with the Home page', async () => {
    await save(editor, [dish('Live dish')])
    await save(editor, [dish('Live dish'), dish('Draft dish')], true)
    expect((await dishesOf()).map((d) => d.name)).toEqual(['Live dish'])
    expect((await dishesOf(true)).map((d) => d.name)).toEqual(['Live dish', 'Draft dish'])
  })

  it('REQ-112: there is no Signature dishes list any more', () => {
    expect(payload.config.collections.map((c) => c.slug)).not.toContain('signature-dishes')
  })
})

describe('REQ-112: the one-off move from Signature dishes (Q257a)', () => {
  const old = () => [
    { _order: 'a1', name: 'Second', photo: image.id, _status: 'published' },
    { _order: 'a0', name: 'First', photo: image.id, _status: 'published' },
    { _order: 'a2', name: 'Never published', photo: image.id, _status: 'draft' },
  ]
  const dir = () => mkdtempSync(path.join(tmpdir(), 'dishes-'))

  it('REQ-112: moves the published dishes in order, keeps a backup, then removes the old records', async () => {
    await mongo().collection('signature-dishes').insertMany(old())
    await mongo()
      .collection('_signature-dishes_versions')
      .insertMany([{ parent: 'x', version: {} }])
    const r = await moveDishesIntoSection(payload, dir())
    expect(r).toMatchObject({
      moved: 2,
      leftOut: ['Never published'],
      waiting: null,
      removed: ['signature-dishes', '_signature-dishes_versions'],
    })
    expect((await dishesOf()).map((d) => d.name)).toEqual(['First', 'Second'])
    expect(existsSync(r.backup!)).toBe(true)
    const backup = JSON.parse(readFileSync(r.backup!, 'utf8'))
    expect(backup['signature-dishes']).toHaveLength(3)
    expect(await tables()).not.toContain('signature-dishes')
  })

  it('REQ-112: run again, it does nothing', async () => {
    await mongo().collection('signature-dishes').insertMany(old())
    await moveDishesIntoSection(payload, dir())
    expect(await moveDishesIntoSection(payload)).toMatchObject({ moved: 0, removed: [] })
  })

  it('REQ-112: dishes already in the section are kept; the old records still go, after a backup', async () => {
    await save(editor, [dish('Our own dish')])
    await mongo().collection('signature-dishes').insertMany(old())
    const r = await moveDishesIntoSection(payload, dir())
    expect(r.moved).toBe(0)
    expect(r.removed).toEqual(['signature-dishes'])
    expect((await dishesOf()).map((d) => d.name)).toEqual(['Our own dish'])
  })

  it('REQ-112: with unpublished Home page changes, it waits and changes nothing', async () => {
    await save(editor, [dish('Draft dish')], true)
    await mongo().collection('signature-dishes').insertMany(old())
    const r = await moveDishesIntoSection(payload, dir())
    expect(r.waiting).toMatch(/unpublished changes/)
    expect(r.removed).toEqual([])
    expect(await dishesOf()).toEqual([])
    expect(await tables()).toContain('signature-dishes')
  })

  it('REQ-112: with nothing published to move and none in the section, nothing is removed', async () => {
    await mongo()
      .collection('signature-dishes')
      .insertMany([{ _order: 'a0', name: 'X', photo: image.id, _status: 'draft' }])
    const r = await moveDishesIntoSection(payload, dir())
    expect(r.removed).toEqual([])
    expect(await tables()).toContain('signature-dishes')
  })
})
