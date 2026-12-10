/**
 * Header (ADR-0044): REQ-046 to REQ-049.
 * Calls use overrideAccess: false with a real user (or none, for the public),
 * so the access rules in src/access are exercised.
 */
import config from '@/payload.config'
import type { Header, Media, User } from '@/payload-types'
import { seedHeader, V14_HEADER } from '@/seed/header'
import sharp from 'sharp'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

let payload: Payload
let n = 0
let editor: User

const password = 'test-password-123'

const newUser = (data: { role?: User['role'] }) =>
  payload.create({
    collection: 'users',
    data: {
      email: `header${++n}@test.local`,
      password,
      ...data,
    } as RequiredDataFromCollectionSlug<'users'>,
    overrideAccess: true,
  })

const upload = (data: Buffer, mimetype: string, name: string) =>
  payload.create({
    collection: 'media',
    data: { alt: name },
    file: { data, mimetype, name, size: data.length },
    overrideAccess: true,
  })

type HeaderInput = Partial<Pick<Header, 'links' | 'buttons'>>

const save = (user: User | null, data: HeaderInput) =>
  // REQ-098: an editor's save that goes live is a Publish.
  payload.updateGlobal({
    slug: 'header',
    data: { ...data, _status: 'published' },
    overrideAccess: false,
    user,
  })

const link = (label: string, to: string) => ({ label, link: to })
const button = (label: string | null, to: string | null, style = 'outline') =>
  ({ label, link: to, style }) as NonNullable<Header['buttons']>[number]

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  for (const collection of ['media', 'users'] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  await payload.updateGlobal({
    slug: 'header',
    data: { links: [], buttons: [], _status: 'published' },
  })
  await payload.updateGlobal({
    slug: 'site-details',
    data: { logo: { onLight: null, onDark: null } },
  })
  editor = await newUser({ role: 'editor' })
})

describe('REQ-046: header links', () => {
  it('REQ-046: an editor sets the links, and the public reads them in order', async () => {
    await save(editor, { links: [link('Menu', '/#dishes'), link('Careers', '/careers')] })
    const seen = await payload.findGlobal({ slug: 'header', overrideAccess: false })
    expect(seen.links?.map((l) => [l.label, l.link])).toEqual([
      ['Menu', '/#dishes'],
      ['Careers', '/careers'],
    ])
  })

  it('REQ-046: the public cannot change the header or read its history', async () => {
    await expect(save(null, { links: [link('Menu', '/#dishes')] })).rejects.toThrow()
    await save(editor, { links: [link('Menu', '/#dishes')] })
    await expect(
      payload.findGlobalVersions({ slug: 'header', overrideAccess: false }),
    ).rejects.toThrow()
    const history = await payload.findGlobalVersions({
      slug: 'header',
      overrideAccess: false,
      user: editor,
    })
    expect(history.totalDocs).toBeGreaterThan(0)
  })

  it('REQ-046: a link goes to a page on this site or a full web address', async () => {
    for (const ok of ['/careers', '/#catering', '/', 'https://www.zomato.com/x']) {
      await save(editor, { links: [link('Ok', ok)] })
    }
    for (const bad of [
      'careers',
      '#catering',
      'www.zomato.com',
      '/a page',
      'javascript:alert(1)',
    ]) {
      await expect(save(editor, { links: [link('Bad', bad)] }), bad).rejects.toThrow()
    }
  })

  it('REQ-046: words and link are required; words are at most 30 characters; at most 8 links', async () => {
    await expect(save(editor, { links: [link('', '/x')] })).rejects.toThrow()
    await expect(save(editor, { links: [link('Menu', '')] })).rejects.toThrow()
    await expect(save(editor, { links: [link('x'.repeat(31), '/x')] })).rejects.toThrow()
    const nine = Array.from({ length: 9 }, (_, i) => link(`L${i}`, `/l${i}`))
    await expect(save(editor, { links: nine })).rejects.toThrow()
    await save(editor, { links: nine.slice(0, 8) })
  })
})

describe('REQ-047: the highlighted button', () => {
  it('REQ-047: an editor sets its words, where it goes and its style', async () => {
    const h = await save(editor, { buttons: [button('Reserve a table', '/#reserve')] })
    expect(h.buttons?.[0]).toMatchObject({
      label: 'Reserve a table',
      link: '/#reserve',
      style: 'outline',
    })
  })

  it('REQ-047: no row hides it; a row needs both its words and a link', async () => {
    await save(editor, { buttons: [] })
    await expect(save(editor, { buttons: [button('Reserve', null)] })).rejects.toThrow()
    await expect(save(editor, { buttons: [button(null, '/#reserve')] })).rejects.toThrow()
  })

  it('REQ-047: its link must be well formed and its words at most 30 characters', async () => {
    await expect(save(editor, { buttons: [button('Reserve', 'reserve')] })).rejects.toThrow()
    await expect(save(editor, { buttons: [button('x'.repeat(31), '/#reserve')] })).rejects.toThrow()
  })

  it('REQ-094: the header holds at most one button, in one of the three styles', async () => {
    await expect(
      save(editor, { buttons: [button('A', '/#a'), button('B', '/#b')] }),
    ).rejects.toThrow()
    await expect(save(editor, { buttons: [button('A', '/#a', 'huge')] })).rejects.toThrow()
    for (const style of ['filled', 'outline', 'text'])
      await save(editor, { buttons: [button('A', '/#a', style)] })
  })
})

describe('REQ-048: the logo', () => {
  it('REQ-048: Site details holds optional SVG or PNG logos for light and dark backgrounds', async () => {
    const solid = sharp({ create: { width: 2, height: 2, channels: 3, background: '#004547' } })
    const png = await upload(await solid.clone().png().toBuffer(), 'image/png', `logo-${++n}.png`)
    const svg = await upload(
      Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><rect width="24" height="24"/></svg>',
      ),
      'image/svg+xml',
      `logo-${++n}.svg`,
    )
    const jpeg = await upload(
      await solid.clone().jpeg().toBuffer(),
      'image/jpeg',
      `logo-${++n}.jpg`,
    )
    const details = await payload.updateGlobal({
      slug: 'site-details',
      data: { logo: { onLight: svg.id, onDark: png.id } },
      overrideAccess: false,
      user: editor,
    })
    expect((details.logo?.onLight as Media).id).toBe(svg.id)
    expect((details.logo?.onDark as Media).id).toBe(png.id)
    for (const side of ['onLight', 'onDark'] as const) {
      await expect(
        payload.updateGlobal({
          slug: 'site-details',
          data: { logo: { [side]: jpeg.id } },
          overrideAccess: false,
          user: editor,
        }),
        side,
      ).rejects.toThrow()
    }
    // Both are optional.
    await payload.updateGlobal({
      slug: 'site-details',
      data: { logo: { onLight: null, onDark: null } },
      overrideAccess: false,
      user: editor,
    })
  })
})

describe("REQ-049: filling the header with v14's values", () => {
  it('REQ-049: an empty header gets the v14 links and button', async () => {
    expect(await seedHeader(payload)).toEqual({ links: 'added', button: 'added' })
    const h = await payload.findGlobal({ slug: 'header' })
    expect(h.links?.map((l) => [l.label, l.link])).toEqual(
      V14_HEADER.links.map((l) => [l.label, l.link]),
    )
    expect(h.buttons).toMatchObject(V14_HEADER.buttons)
  })

  it('REQ-049: never overwrites what an editor changed', async () => {
    await save(editor, { links: [link('Our story', '/#story')] })
    expect(await seedHeader(payload)).toEqual({ links: 'skipped', button: 'added' })
    const h = await payload.findGlobal({ slug: 'header' })
    expect(h.links?.map((l) => l.label)).toEqual(['Our story'])
    await save(editor, { buttons: [button('Book', '/book')] })
    expect(await seedHeader(payload)).toEqual({ links: 'skipped', button: 'skipped' })
    expect((await payload.findGlobal({ slug: 'header' })).buttons?.[0]?.label).toBe('Book')
  })
})
