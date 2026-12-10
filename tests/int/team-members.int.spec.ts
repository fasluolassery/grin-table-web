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

let payload: Payload
let n = 0
let admin: User
let editor: User
let photo: Media
let otherPhoto: Media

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

type MemberInput = { photo?: number | string }

const member = (data: MemberInput = {}) =>
  ({ photo: photo.id, ...data }) as RequiredDataFromCollectionSlug<'team-members'>

/** The photo's id, whether the photo came back as an id or a full Media record. */
const photoOf = (m: { photo: unknown }) =>
  typeof m.photo === 'object' && m.photo ? (m.photo as Media).id : m.photo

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
  await payload.db.deleteVersions({ collection: 'team-members', where: {} })
  admin = await newUser({ role: 'admin' })
  editor = await newUser({ role: 'editor' })
  const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#004547' } })
    .png()
    .toBuffer()
  const upload = () =>
    payload.create({
      collection: 'media',
      data: { alt: 'A team member' },
      file: { data: png, mimetype: 'image/png', name: `face-${++n}.png`, size: png.length },
      overrideAccess: true,
    })
  photo = await upload()
  otherPhoto = await upload()
})

describe('REQ-017: team members are photos, and who manages them', () => {
  it('REQ-017: a member is just a photo, which is required', async () => {
    const m = await create(editor)
    expect(photoOf(m)).toBe(photo.id)
    await expect(create(editor, { photo: undefined })).rejects.toThrow()
    // Q158a: nothing else to fill in.
    const fields = payload.collections['team-members'].config.fields
      .filter((f) => 'name' in f)
      .map((f) => (f as { name: string }).name)
    const automatic = ['updatedAt', 'createdAt']
    expect(fields.filter((f) => !f.startsWith('_') && !automatic.includes(f))).toEqual(['photo'])
  })

  it('REQ-017: admins and editors can edit and delete; the public cannot add', async () => {
    const m = await create(admin)
    await payload.update({
      collection: 'team-members',
      id: m.id,
      data: { photo: otherPhoto.id },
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
    const m = await create(editor)
    await payload.update({
      collection: 'team-members',
      id: m.id,
      data: { photo: otherPhoto.id },
      draft: true,
      overrideAccess: false,
      user: editor,
    })
    expect(photoOf((await publicFind()).docs[0])).toBe(photo.id)
    const draft = await payload.findByID({
      collection: 'team-members',
      id: m.id,
      draft: true,
      overrideAccess: false,
      user: editor,
    })
    expect(photoOf(draft)).toBe(otherPhoto.id)
  })

  it('REQ-015: editors see the version history and can restore an earlier version', async () => {
    const m = await create(editor)
    await payload.update({
      collection: 'team-members',
      id: m.id,
      data: { photo: otherPhoto.id },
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
    const first = versions.docs.find((v) => photoOf(v.version) === photo.id)
    await payload.restoreVersion({
      collection: 'team-members',
      id: String(first!.id),
      overrideAccess: false,
      user: editor,
    })
    expect(photoOf((await publicFind()).docs[0])).toBe(photo.id)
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
    const a = await create(editor)
    const b = await create(editor)
    const c = await create(editor)
    expect((await publicFind()).docs.map((d) => d.id)).toEqual([a.id, b.id, c.id])
  })

  it('REQ-016: an editor can move a member, and the site order follows', async () => {
    const a = await create(editor)
    const b = await create(editor)
    const c = await create(editor)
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
    const a = await create(editor)
    const b = await create(editor)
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
