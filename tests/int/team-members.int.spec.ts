/**
 * Team members (ADR-0033): REQ-014 to REQ-017.
 * Calls use overrideAccess: false with a real user (or none, for the public),
 * so the access rules in src/access are exercised.
 */
import config from '@/payload.config'
import type { Media, TeamMember, User } from '@/payload-types'
import sharp from 'sharp'
import {
  createLocalReq,
  getPayload,
  type Payload,
  type RequiredDataFromCollectionSlug,
} from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { type ListIds, resetLists } from './lists.helper'

let payload: Payload
let n = 0
let admin: User
let editor: User
let photo: Media
let lists: ListIds

const password = 'test-password-123'

const newUser = (data: { role?: User['role'] }) =>
  payload.create({
    collection: 'users',
    data: {
      email: `team${++n}@test.local`,
      password,
      ...data,
    } as RequiredDataFromCollectionSlug<'users'>,
    overrideAccess: true,
  })

type MemberInput = Partial<Omit<TeamMember, 'photo' | 'team'>> & {
  photo?: number | string
  team?: number | string
}

const member = (data: MemberInput = {}) =>
  ({
    name: `Member ${++n}`,
    role: 'Cook',
    photo: photo.id,
    team: lists.teams.Kitchen,
    ...data,
  }) as RequiredDataFromCollectionSlug<'team-members'>

const create = (user: User | null, data: MemberInput = {}, draft = false) =>
  payload.create({
    collection: 'team-members',
    data: { ...member(data), _status: draft ? 'draft' : 'published' },
    draft,
    overrideAccess: false,
    user,
  })

const publicFind = () =>
  payload.find({ collection: 'team-members', overrideAccess: false, sort: '_order' })

/** Calls the real POST /api/reorder endpoint that Payload adds for orderable collections. */
const reorder = async (user: User | null, body: Record<string, unknown>) => {
  const endpoint = payload.config.endpoints.find(
    (e) => e.path === '/reorder' && e.method === 'post',
  )
  if (!endpoint) throw new Error('reorder endpoint missing')
  const req = await createLocalReq(user ? { user: { ...user, collection: 'users' } } : {}, payload)
  req.json = async () => body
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
  for (const collection of ['team-members', 'media', 'users'] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  lists = await resetLists(payload)
  await payload.db.deleteVersions({ collection: 'team-members', where: {} })
  admin = await newUser({ role: 'admin' })
  editor = await newUser({ role: 'editor' })
  const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#004547' } })
    .png()
    .toBuffer()
  photo = await payload.create({
    collection: 'media',
    data: { alt: 'A team member' },
    file: { data: png, mimetype: 'image/png', name: `face-${++n}.png`, size: png.length },
    overrideAccess: true,
  })
})

describe('REQ-017: team member fields and who manages them', () => {
  it('REQ-017: an editor can add a member with every field', async () => {
    const m = await create(editor, {
      bio: 'Twenty years at the tandoor.',
      team: lists.teams.Kitchen,
      featured: true,
    })
    expect((m.team as { name: string }).name).toBe('Kitchen')
    expect(m).toMatchObject({
      role: 'Cook',
      featured: true,
      bio: 'Twenty years at the tandoor.',
    })
  })

  it('REQ-017: featured defaults to false, and any number can be featured', async () => {
    expect((await create(editor)).featured).toBe(false)
    await create(editor, { featured: true })
    await create(editor, { featured: true })
    const featured = await payload.find({
      collection: 'team-members',
      where: { featured: { equals: true } },
    })
    expect(featured.totalDocs).toBe(2)
  })

  it('REQ-017: only the photo is required; name, role and team are optional', async () => {
    const noPhoto = member() as Record<string, unknown>
    delete noPhoto.photo
    await expect(
      payload.create({
        collection: 'team-members',
        data: noPhoto as never,
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow()
    const photoOnly = member() as Record<string, unknown>
    for (const optional of ['name', 'role', 'team']) delete photoOnly[optional]
    const m = await payload.create({
      collection: 'team-members',
      data: photoOnly as never,
      overrideAccess: false,
      user: editor,
    })
    expect(m.name ?? null).toBeNull()
    expect(m.team ?? null).toBeNull()
  })

  it('REQ-017: team must be an item from the Teams list', async () => {
    await expect(create(editor, { team: '000000000000000000000000' as never })).rejects.toThrow()
    const m = await create(editor, { team: lists.teams.Service })
    expect((m.team as { name: string }).name).toBe('Service')
  })

  it('REQ-017: the short bio is at most 500 characters', async () => {
    await expect(create(editor, { bio: 'x'.repeat(501) })).rejects.toThrow()
  })

  it('REQ-017: admins and editors can edit and delete; the public cannot add', async () => {
    const m = await create(admin)
    await payload.update({
      collection: 'team-members',
      id: m.id,
      data: { role: 'Head Chef' },
      overrideAccess: false,
      user: editor,
    })
    await payload.delete({
      collection: 'team-members',
      id: m.id,
      overrideAccess: false,
      user: editor,
    })
    await expect(create(null)).rejects.toThrow()
  })
})

describe('REQ-014: the public sees only published content', () => {
  it('REQ-014: a draft is hidden from the public but visible to signed-in users', async () => {
    await create(editor, {}, true)
    expect((await publicFind()).totalDocs).toBe(0)
    const seen = await payload.find({
      collection: 'team-members',
      draft: true,
      overrideAccess: false,
      user: editor,
    })
    expect(seen.totalDocs).toBe(1)
  })

  it('REQ-014: once published, the public sees it', async () => {
    const m = await create(editor, {}, true)
    await payload.update({
      collection: 'team-members',
      id: m.id,
      data: { _status: 'published' },
      overrideAccess: false,
      user: editor,
    })
    expect((await publicFind()).totalDocs).toBe(1)
  })
})

describe('REQ-015: drafts, publishing and version history', () => {
  it('REQ-015: a draft edit of a published member stays hidden until published', async () => {
    const m = await create(editor, { role: 'Cook' })
    await payload.update({
      collection: 'team-members',
      id: m.id,
      data: { role: 'Head Chef' },
      draft: true,
      overrideAccess: false,
      user: editor,
    })
    expect((await publicFind()).docs[0].role).toBe('Cook')
    const draft = await payload.findByID({
      collection: 'team-members',
      id: m.id,
      draft: true,
      overrideAccess: false,
      user: editor,
    })
    expect(draft.role).toBe('Head Chef')
  })

  it('REQ-015: editors see the version history and can restore an earlier version', async () => {
    const m = await create(editor, { role: 'Cook' })
    await payload.update({
      collection: 'team-members',
      id: m.id,
      data: { role: 'Head Chef' },
      overrideAccess: false,
      user: editor,
    })
    const versions = await payload.findVersions({
      collection: 'team-members',
      where: { parent: { equals: m.id } },
      sort: 'createdAt',
      overrideAccess: false,
      user: editor,
    })
    expect(versions.totalDocs).toBeGreaterThanOrEqual(2)
    const first = versions.docs.find((v) => v.version.role === 'Cook')
    await payload.restoreVersion({
      collection: 'team-members',
      id: String(first!.id),
      overrideAccess: false,
      user: editor,
    })
    expect((await publicFind()).docs[0].role).toBe('Cook')
  })

  it('REQ-015: the public cannot read the version history', async () => {
    await create(editor)
    await expect(
      payload.findVersions({ collection: 'team-members', overrideAccess: false }),
    ).rejects.toThrow()
  })
})

describe('REQ-016: drag-to-reorder', () => {
  it('REQ-016: new members are added at the end of the order', async () => {
    const a = await create(editor, { name: 'A' })
    const b = await create(editor, { name: 'B' })
    const c = await create(editor, { name: 'C' })
    expect((await publicFind()).docs.map((d) => d.id)).toEqual([a.id, b.id, c.id])
  })

  it('REQ-016: an editor can move a member, and the site order follows', async () => {
    const a = await create(editor, { name: 'A' })
    const b = await create(editor, { name: 'B' })
    const c = await create(editor, { name: 'C' })
    const target = (await payload.findByID({
      collection: 'team-members',
      id: a.id,
    })) as TeamMember & { _order: string }
    const res = await reorder(editor, {
      collectionSlug: 'team-members',
      docsToMove: [c.id],
      newKeyWillBe: 'less',
      orderableFieldName: '_order',
      target: { id: a.id, key: target._order },
    })
    expect(res instanceof Response && res.status).toBe(200)
    expect((await publicFind()).docs.map((d) => d.id)).toEqual([c.id, a.id, b.id])
  })

  it('REQ-016: the public cannot reorder', async () => {
    const a = await create(editor, { name: 'A' })
    const b = await create(editor, { name: 'B' })
    const target = (await payload.findByID({
      collection: 'team-members',
      id: a.id,
    })) as TeamMember & { _order: string }
    const res = await reorder(null, {
      collectionSlug: 'team-members',
      docsToMove: [b.id],
      newKeyWillBe: 'less',
      orderableFieldName: '_order',
      target: { id: a.id, key: target._order },
    })
    expect(res instanceof Response && res.status === 200).toBe(false)
    expect((await publicFind()).docs.map((d) => d.id)).toEqual([a.id, b.id])
  })
})
