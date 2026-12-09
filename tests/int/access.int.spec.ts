/**
 * One test (or group) per requirement: REQ-002 to REQ-004, REQ-007 to REQ-013 (ADR-0019).
 * Every call uses overrideAccess: false with a real user, so the access rules are exercised.
 */
import config from '@/payload.config'
import * as access from '@/access'
import {
  BanquetPackages,
  banquetPackageFields,
  banquetPackagesAccess,
} from '@/collections/BanquetPackages'
import { BanquetSpaces, banquetSpaceFields, banquetSpacesAccess } from '@/collections/BanquetSpaces'
import {
  CateringServices,
  cateringServiceFields,
  cateringServicesAccess,
} from '@/collections/CateringServices'
import {
  GalleryCategories,
  galleryCategoriesAccess,
  galleryCategoryFields,
} from '@/collections/GalleryCategories'
import { GalleryPhotos, galleryPhotoFields, galleryPhotosAccess } from '@/collections/GalleryPhotos'
import { JobOpenings, jobOpeningFields, jobOpeningsAccess } from '@/collections/JobOpenings'
import {
  BlogCategories,
  blogCategoriesAccess,
  blogCategoryFields,
} from '@/collections/BlogCategories'
import { LISTS, listAccess, listFields } from '@/collections/Lists'
import { Locations, locationFields, locationsAccess } from '@/collections/Locations'
import { Posts, postFields, postsAccess } from '@/collections/Posts'
import { Media, mediaAccess, mediaFields } from '@/collections/Media'
import { Header, headerAccess, headerFields } from '@/globals/Header'
import { SiteDetails, siteDetailsAccess, siteDetailsFields } from '@/globals/SiteDetails'
import { TeamMembers, teamMemberFields, teamMembersAccess } from '@/collections/TeamMembers'
import { Users, userFields, usersAccess } from '@/collections/Users'
import type { User } from '@/payload-types'
import sharp from 'sharp'
import {
  getPayload,
  type Payload,
  type PayloadRequest,
  type RequiredDataFromCollectionSlug,
} from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

let payload: Payload
let n = 0
const email = () => `user${++n}@test.local`
const password = 'test-password-123'

const reset = async () => {
  await payload.db.deleteMany({ collection: 'users', where: {} })
  await payload.db.deleteMany({ collection: 'media', where: {} })
}

/** Simulates the "create first user" screen: Payload creates it with access bypassed. */
const firstUser = (role: 'admin' | 'editor' = 'editor') =>
  payload.create({
    collection: 'users',
    data: { email: email(), password, role },
    overrideAccess: true,
  })

const createAs = (user: User | null, data: { role?: User['role']; name?: string }) =>
  payload.create({
    collection: 'users',
    data: { email: email(), password, ...data } as RequiredDataFromCollectionSlug<'users'>,
    overrideAccess: false,
    user,
  })

/** payload.unlock() has no typed `user` option; it reads req.user (createLocalReq). */
const asUser = (user: User) =>
  ({ user: { ...user, collection: 'users' as const } }) as Partial<PayloadRequest>

const png = async () => ({
  data: await sharp({ create: { width: 1, height: 1, channels: 3, background: '#004547' } })
    .png()
    .toBuffer(),
  mimetype: 'image/png',
  name: `pixel-${++n}.png`,
  size: 70,
})

const uploadAs = async (user: User | null) =>
  payload.create({
    collection: 'media',
    data: { alt: 'A pixel' },
    file: await png(),
    overrideAccess: false,
    user,
  })

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})
beforeEach(reset)

describe('REQ-007: one role per user', () => {
  it('REQ-007: role is a single choice of admin or editor', () => {
    const role = payload.collections.users.config.fields.find(
      (f) => 'name' in f && f.name === 'role',
    )
    expect(role?.type).toBe('select')
    expect(role && 'hasMany' in role && role.hasMany).toBeFalsy()
    expect(
      role && 'options' in role && role.options.map((o) => (typeof o === 'string' ? o : o.value)),
    ).toEqual(['admin', 'editor'])
  })

  it('REQ-007: rejects any other role', async () => {
    const admin = await firstUser()
    await expect(createAs(admin, { role: 'owner' as never })).rejects.toThrow()
  })
})

describe('REQ-010: first user is admin, later users default to editor', () => {
  it('REQ-010: the first user becomes admin even if editor was chosen', async () => {
    expect((await firstUser('editor')).role).toBe('admin')
  })

  it('REQ-010: a later user starts as editor', async () => {
    const admin = await firstUser()
    expect((await createAs(admin, {})).role).toBe('editor')
  })
})

describe('REQ-008 / REQ-002 / REQ-003: managing users', () => {
  it('REQ-002, REQ-008: an admin can create admins and editors, update and delete users', async () => {
    const admin = await firstUser()
    const admin2 = await createAs(admin, { role: 'admin' })
    const editor = await createAs(admin, { role: 'editor' })
    expect(admin2.role).toBe('admin')
    const all = await payload.find({ collection: 'users', overrideAccess: false, user: admin })
    expect(all.totalDocs).toBe(3)
    await payload.update({
      collection: 'users',
      id: editor.id,
      data: { name: 'Renamed' },
      overrideAccess: false,
      user: admin,
    })
    await payload.delete({ collection: 'users', id: editor.id, overrideAccess: false, user: admin })
    expect((await payload.count({ collection: 'users' })).totalDocs).toBe(2)
  })

  it('REQ-003, REQ-008: an editor cannot create users', async () => {
    const admin = await firstUser()
    const editor = await createAs(admin, {})
    await expect(createAs(editor, {})).rejects.toThrow()
  })

  it('REQ-008: an editor sees only their own account', async () => {
    const admin = await firstUser()
    const editor = await createAs(admin, {})
    await createAs(admin, {})
    const seen = await payload.find({ collection: 'users', overrideAccess: false, user: editor })
    expect(seen.docs.map((u) => u.id)).toEqual([editor.id])
  })

  it('REQ-008: an editor can update their own name', async () => {
    const admin = await firstUser()
    const editor = await createAs(admin, {})
    const updated = await payload.update({
      collection: 'users',
      id: editor.id,
      data: { name: 'Staff' },
      overrideAccess: false,
      user: editor,
    })
    expect(updated.name).toBe('Staff')
  })

  it('REQ-003, REQ-008: an editor cannot update or delete another user', async () => {
    const admin = await firstUser()
    const editor = await createAs(admin, {})
    const other = await createAs(admin, {}) // another editor, so the last-admin guard can't be what refuses
    await expect(
      payload.update({
        collection: 'users',
        id: other.id,
        data: { name: 'x' },
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow()
    await expect(
      payload.delete({ collection: 'users', id: other.id, overrideAccess: false, user: editor }),
    ).rejects.toThrow()
    expect((await payload.count({ collection: 'users' })).totalDocs).toBe(3)
  })
})

describe('REQ-008: unlocking accounts', () => {
  it('REQ-008: users declares every auth operation explicitly, so Payload defaults never apply', () => {
    expect(Object.keys(usersAccess).sort()).toEqual([
      'admin',
      'create',
      'delete',
      'read',
      'unlock',
      'update',
    ])
  })

  it('REQ-008: an editor cannot unlock a locked-out account', async () => {
    const admin = await firstUser()
    const editor = await createAs(admin, {})
    await expect(
      payload.unlock({
        collection: 'users',
        data: { email: admin.email, password: '' }, // unlock ignores password; its type requires it
        overrideAccess: false,
        req: asUser(editor),
      }),
    ).rejects.toThrow()
  })

  it('REQ-008: an admin can unlock a locked-out account', async () => {
    const admin = await firstUser()
    const editor = await createAs(admin, {})
    await expect(
      payload.unlock({
        collection: 'users',
        data: { email: editor.email, password: '' }, // unlock ignores password; its type requires it
        overrideAccess: false,
        req: asUser(admin),
      }),
    ).resolves.toBeTruthy()
  })
})

describe('REQ-009: only admins change roles', () => {
  it('REQ-009: an editor cannot make themselves admin', async () => {
    const admin = await firstUser()
    const editor = await createAs(admin, {})
    const after = await payload.update({
      collection: 'users',
      id: editor.id,
      data: { role: 'admin' },
      overrideAccess: false,
      user: editor,
    })
    expect(after.role).toBe('editor')
  })

  it('REQ-009: an admin can promote an editor', async () => {
    const admin = await firstUser()
    const editor = await createAs(admin, {})
    const after = await payload.update({
      collection: 'users',
      id: editor.id,
      data: { role: 'admin' },
      overrideAccess: false,
      user: admin,
    })
    expect(after.role).toBe('admin')
  })
})

describe('REQ-011: the last admin is protected', () => {
  it('REQ-011: the last admin cannot be deleted', async () => {
    const admin = await firstUser()
    await expect(
      payload.delete({ collection: 'users', id: admin.id, overrideAccess: false, user: admin }),
    ).rejects.toThrow(/last admin/)
  })

  it('REQ-011: the last admin cannot be demoted', async () => {
    const admin = await firstUser()
    await expect(
      payload.update({
        collection: 'users',
        id: admin.id,
        data: { role: 'editor' },
        overrideAccess: false,
        user: admin,
      }),
    ).rejects.toThrow(/last admin/)
  })

  it('REQ-011: with two admins, one can be demoted', async () => {
    const admin = await firstUser()
    const admin2 = await createAs(admin, { role: 'admin' })
    const after = await payload.update({
      collection: 'users',
      id: admin2.id,
      data: { role: 'editor' },
      overrideAccess: false,
      user: admin,
    })
    expect(after.role).toBe('editor')
  })
})

describe('REQ-012 / REQ-013: media', () => {
  it('REQ-012: an editor can upload, edit and delete media', async () => {
    const admin = await firstUser()
    const editor = await createAs(admin, {})
    const media = await uploadAs(editor)
    await payload.update({
      collection: 'media',
      id: media.id,
      data: { alt: 'Changed' },
      overrideAccess: false,
      user: editor,
    })
    await payload.delete({ collection: 'media', id: media.id, overrideAccess: false, user: editor })
    expect((await payload.count({ collection: 'media' })).totalDocs).toBe(0)
  })

  it('REQ-012: the public cannot upload media', async () => {
    await expect(uploadAs(null)).rejects.toThrow()
  })

  it('REQ-013: the public can view media', async () => {
    const admin = await firstUser()
    await uploadAs(admin)
    const seen = await payload.find({ collection: 'media', overrideAccess: false })
    expect(seen.totalDocs).toBe(1)
  })
})

describe('REQ-004: all access rules come from src/access', () => {
  it('REQ-004: every collection and field access rule is a function exported by src/access', () => {
    const allowed = new Set<unknown>(Object.values(access))
    for (const [collection, rules, fields] of [
      [Users, usersAccess, userFields],
      [Media, mediaAccess, mediaFields],
      [TeamMembers, teamMembersAccess, teamMemberFields],
      [JobOpenings, jobOpeningsAccess, jobOpeningFields],
      [GalleryPhotos, galleryPhotosAccess, galleryPhotoFields],
      [GalleryCategories, galleryCategoriesAccess, galleryCategoryFields],
      [BanquetSpaces, banquetSpacesAccess, banquetSpaceFields],
      [BanquetPackages, banquetPackagesAccess, banquetPackageFields],
      [CateringServices, cateringServicesAccess, cateringServiceFields],
      [Locations, locationsAccess, locationFields],
      [Posts, postsAccess, postFields],
      [BlogCategories, blogCategoriesAccess, blogCategoryFields],
      ...LISTS.map((list) => [list, listAccess, listFields(true)] as const),
      [SiteDetails, siteDetailsAccess, siteDetailsFields],
      [Header, headerAccess, headerFields],
    ] as const) {
      for (const [op, fn] of Object.entries(rules)) {
        expect(allowed.has(fn), `${collection.slug}.access.${op}`).toBe(true)
      }
      for (const field of fields) {
        if ('access' in field && field.access) {
          for (const [op, fn] of Object.entries(field.access)) {
            const name = 'name' in field ? field.name : '?'
            expect(allowed.has(fn), `${collection.slug}.${name}.access.${op}`).toBe(true)
          }
        }
      }
    }
  })
})
