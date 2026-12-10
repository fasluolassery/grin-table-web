/**
 * Home page settings (ADR-0050, ADR-0057, ADR-0060): REQ-060 to REQ-063, REQ-075, REQ-089.
 * Calls use overrideAccess: false with a real user (or none, for the public),
 * so the access rules in src/access are exercised.
 */
import config from '@/payload.config'
import type { HomePage, Media, User, Location } from '@/payload-types'
import { seedHomePage, V14_HOME_PAGE } from '@/seed/homePage'
import { blockOf, heroLook, hiddenAnchors, leadsToHidden, shown } from '@/lib/blocks'
import sharp from 'sharp'
import { DAYS } from '@/collections/Locations'
import { AUTOSAVE_MS } from '@/lib/preview'
import { hoursLines } from '@/site/format'
import { getPayload, type Field, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { TINY_MP4 } from './fixtures'

/** REQ-097: a section block of one kind, from a page or from v15's words. */
const of = <B extends { blockType: string }, T extends B['blockType']>(
  p: { sections?: B[] | null },
  type: T,
) => blockOf(p, type)!

let payload: Payload
let n = 0
let editor: User
let png: Buffer

const newUser = (data: { role?: User['role'] }) =>
  payload.create({
    collection: 'users',
    data: {
      email: `home${++n}@test.local`,
      password: 'test-password-123',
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
const image = () => upload(png, 'image/png', `img-${++n}.png`)
const video = () => upload(TINY_MP4, 'video/mp4', `v-${++n}.mp4`)

/** The full v14 words, with changes on top: every save needs the required text. */
const page = (changes: (p: typeof V14_HOME_PAGE) => void = () => {}) => {
  const p = structuredClone(V14_HOME_PAGE)
  changes(p)
  return p as unknown as Partial<HomePage>
}
const save = (user: User | null, data: Partial<HomePage>) =>
  // REQ-098: an editor's save that goes live is a Publish.
  payload.updateGlobal({
    slug: 'home-page',
    data: { ...data, _status: 'published' },
    overrideAccess: false,
    user,
  })

/** The message Payload gives for one field (its summary names only the field). */
const fieldError = async (attempt: Promise<unknown>) => {
  const error = await attempt.then(
    () => null,
    (e: { data?: { errors?: { message: string }[] } }) => e,
  )
  expect(error, 'the save should fail').not.toBeNull()
  return error?.data?.errors?.map((e) => e.message).join(' ') ?? ''
}

const hero = (media: Media | null, still: Media | null) =>
  page((p) => Object.assign(p.hero, { media: media?.id ?? null, still: still?.id ?? null }))
const kitchen = (videoFile: Media | null, still: Media | null) =>
  page((p) =>
    Object.assign(of(p, 'restaurant'), { video: videoFile?.id ?? null, still: still?.id ?? null }),
  )

/** Start each test with no home page at all, as on a fresh database. */
const emptyPage = async () => {
  await payload.db.deleteVersions({ globalSlug: 'home-page', where: {} })
  const { globals } = payload.db as unknown as {
    globals: { deleteMany: (q: object) => Promise<unknown> }
  }
  await globals.deleteMany({ globalType: 'home-page' })
}

beforeAll(async () => {
  payload = await getPayload({ config: await config })
  png = await sharp({
    create: { width: 8, height: 8, channels: 3, background: '#004547' },
  })
    .png()
    .toBuffer()
})

beforeEach(async () => {
  for (const collection of ['media', 'users'] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  await emptyPage()
  editor = await newUser({ role: 'editor' })
})

describe('REQ-060: the home page text, one tab per section', () => {
  it('REQ-060: editors save it, the public reads it but cannot change it', async () => {
    await save(editor, page())
    const read = await payload.findGlobal({ slug: 'home-page', overrideAccess: false })
    expect(read.hero?.headline).toBe('Every meal is a memory.')
    expect(of(read, 'events').catering?.facts?.map((f) => f.value)).toEqual([
      'Set and custom menus',
      'Perinthalmanna',
    ])
    await expect(save(null, page())).rejects.toThrow()
  })

  it('REQ-060: every label, heading and intro is required', async () => {
    for (const [section, field] of [
      ['hero', 'headline'],
      ['dishes', 'label'],
      ['restaurant', 'intro'],
      ['events', 'heading'],
      ['enquiry', 'intro'],
      ['team', 'heading'],
      ['careers', 'text'],
    ] as const) {
      await expect(
        save(
          editor,
          page((p) => {
            ;((section === 'hero' ? p.hero : of(p, section)) as Record<string, unknown>)[field] = ''
          }),
        ),
        `${section}.${field}`,
      ).rejects.toThrow()
    }
  })

  it('REQ-060: text has length limits', async () => {
    await expect(
      save(
        editor,
        page((p) => (of(p, 'dishes').label = 'x'.repeat(41))),
      ),
    ).rejects.toThrow()
    await expect(
      save(
        editor,
        page((p) => (of(p, 'team').heading = 'x'.repeat(81))),
      ),
    ).rejects.toThrow()
    await expect(
      save(
        editor,
        page((p) => (of(p, 'team').intro = 'x'.repeat(301))),
      ),
    ).rejects.toThrow()
  })

  it('REQ-060: a button needs both its words and a link; a phone link is allowed', async () => {
    const careers = (buttons: unknown[]) =>
      page((p) => (of(p, 'careers').buttons = buttons as never))
    expect(await fieldError(save(editor, careers([{ label: 'Call us', link: '' }])))).toMatch(
      /required/i,
    )
    await save(editor, careers([]))
    await save(editor, careers([{ label: 'Call us', link: 'tel:+919526448899' }]))
    await expect(save(editor, careers([{ label: 'Call us', link: 'call me' }]))).rejects.toThrow()
  })

  it('REQ-060: each save is kept in the version history (drafts since REQ-098)', async () => {
    await save(editor, page())
    await save(
      editor,
      page((p) => (of(p, 'team').heading = 'Our people')),
    )
    const { docs } = await payload.findGlobalVersions({ slug: 'home-page' })
    expect(docs.length).toBeGreaterThanOrEqual(2)
    expect(payload.globals.config.find((g) => g.slug === 'home-page')?.versions).toMatchObject({
      drafts: { autosave: { interval: AUTOSAVE_MS } },
    })
  })
})

describe('REQ-061: the hero is one image or one video', () => {
  it('REQ-061: an image needs no still image', async () => {
    await save(editor, hero(await image(), null))
  })

  it('REQ-061: a video needs a still image', async () => {
    const clip = await video()
    expect(await fieldError(save(editor, hero(clip, null)))).toContain(
      'A video needs a still image',
    )
    const saved = await save(editor, hero(clip, await image()))
    expect((saved.hero?.media as Media).mimeType).toBe('video/mp4')
  })

  it('REQ-061: the still image must be an image', async () => {
    expect(await fieldError(save(editor, hero(await video(), await video())))).toContain(
      'invalid selections',
    )
  })

  it('REQ-061: a file the hero uses cannot be deleted', async () => {
    const clip = await video()
    await save(editor, hero(clip, await image()))
    await expect(
      payload.delete({ collection: 'media', id: clip.id, overrideAccess: false, user: editor }),
    ).rejects.toThrow('Home page')
  })
})

const phone = (media: Media | null, still: Media | null) =>
  page((p) =>
    Object.assign(p.hero, { phoneMedia: media?.id ?? null, phoneStill: still?.id ?? null }),
  )

describe('REQ-075: a separate hero image or video for phones', () => {
  it('REQ-075: it is optional', async () => {
    const saved = await save(editor, phone(null, null))
    expect(saved.hero?.phoneMedia ?? null).toBeNull()
  })

  it('REQ-075: a phone image needs no still image', async () => {
    const saved = await save(editor, phone(await image(), null))
    expect((saved.hero?.phoneMedia as Media).mimeType).toBe('image/png')
  })

  it('REQ-075: a phone video needs its own still image, which must be an image', async () => {
    const clip = await video()
    expect(await fieldError(save(editor, phone(clip, null)))).toContain(
      'A video needs a still image',
    )
    expect(await fieldError(save(editor, phone(clip, await video())))).toContain(
      'invalid selections',
    )
    await save(editor, phone(clip, await image()))
  })

  it('REQ-075: a file the phone version uses cannot be deleted', async () => {
    const file = await image()
    await save(editor, phone(file, null))
    await expect(
      payload.delete({ collection: 'media', id: file.id, overrideAccess: false, user: editor }),
    ).rejects.toThrow('Home page')
  })
})

describe('REQ-062: the kitchen video in The Restaurant', () => {
  it('REQ-062: it is optional', async () => {
    await save(editor, kitchen(null, null))
  })

  it('REQ-062: it must be a video, with a still image', async () => {
    expect(await fieldError(save(editor, kitchen(await image(), null)))).toContain(
      'invalid selections',
    )
    const clip = await video()
    expect(await fieldError(save(editor, kitchen(clip, null)))).toContain(
      'A video needs a still image',
    )
    await save(editor, kitchen(clip, await image()))
  })
})

describe("REQ-063: filling the home page with v14's words", () => {
  it('REQ-063: an empty page gets every section', async () => {
    const { added } = await seedHomePage(payload)
    expect(added).toEqual(Object.keys(V14_HOME_PAGE))
    const read = await payload.findGlobal({ slug: 'home-page' })
    expect(of(read, 'careers').buttons).toMatchObject(of(V14_HOME_PAGE, 'careers').buttons!)
    expect(of(read, 'events').banquets?.heading).toBe(of(V14_HOME_PAGE, 'events').banquets!.heading)
  })

  it("REQ-063: an editor's words are left alone", async () => {
    await save(
      editor,
      page((p) => (of(p, 'team').heading = 'Our people')),
    )
    expect((await seedHomePage(payload)).added).toEqual([])
    const read = await payload.findGlobal({ slug: 'home-page' })
    expect(of(read, 'team').heading).toBe('Our people')
  })
})

describe('REQ-089: search and link-preview settings', () => {
  const seo = (changes: Record<string, unknown>) =>
    page((p) => Object.assign(p.seo, changes)) as Partial<HomePage>

  it('REQ-089: the page title and description are required and limited', async () => {
    expect(await fieldError(save(editor, seo({ title: '' })))).toMatch(/required/i)
    expect(await fieldError(save(editor, seo({ description: '' })))).toMatch(/required/i)
    expect(await fieldError(save(editor, seo({ title: 'x'.repeat(71) })))).toMatch(/shorter/i)
    expect(await fieldError(save(editor, seo({ description: 'x'.repeat(201) })))).toMatch(
      /shorter/i,
    )
  })

  it('REQ-089: the link-preview title, description and image are optional', async () => {
    await save(editor, seo({ shareTitle: null, shareDescription: null, shareImage: null }))
    const read = await payload.findGlobal({ slug: 'home-page' })
    expect(read.seo?.title).toBe(V14_HOME_PAGE.seo.title)
  })

  it('REQ-089: the preview image must be an image, and cannot be deleted while used', async () => {
    expect(await fieldError(save(editor, seo({ shareImage: (await video()).id })))).toMatch(
      /invalid/i,
    )
    const file = await image()
    await save(editor, seo({ shareImage: file.id }))
    await expect(
      payload.delete({ collection: 'media', id: file.id, overrideAccess: false, user: editor }),
    ).rejects.toThrow('Home page')
  })

  it('REQ-089: the one-off command fills it with v15’s wording', async () => {
    await seedHomePage(payload)
    const read = await payload.findGlobal({ slug: 'home-page' })
    expect(read.seo).toMatchObject(V14_HOME_PAGE.seo)
  })
})

describe('REQ-097: sections are blocks', () => {
  const kinds = (p: Partial<HomePage> | HomePage) => p.sections?.map((b) => b.blockType)
  const withSections = (change: (s: NonNullable<HomePage['sections']>) => unknown[]) =>
    page((p) => {
      p.sections = change(p.sections as NonNullable<HomePage['sections']>) as typeof p.sections
    })

  it('REQ-097: editors reorder, remove and repeat sections; the page keeps their order', async () => {
    await save(
      editor,
      withSections((s) => [s[5], s[1], { ...s[1], anchor: 'outdoors', heading: 'Outdoors' }, s[0]]),
    )
    const read = await payload.findGlobal({ slug: 'home-page' })
    expect(kinds(read)).toEqual(['careers', 'restaurant', 'restaurant', 'dishes'])
    expect(read.sections?.map((b) => b.anchor)).toEqual([
      'careers',
      'restaurant',
      'outdoors',
      'dishes',
    ])
  })

  it('REQ-097: each link name is unique, well formed and not one the page uses', async () => {
    const named = (anchor: string) =>
      withSections((s) => [...s, { ...s[0], id: undefined, anchor }])
    expect(await fieldError(save(editor, named('dishes')))).toBe(
      'Two sections use the link name "dishes". Give each its own.',
    )
    expect(await fieldError(save(editor, named('Our Dishes')))).toBe(
      'Use lowercase letters, numbers and dashes, starting with a letter.',
    )
    expect(await fieldError(save(editor, named('top')))).toBe('"top" is used by the page itself.')
    await save(editor, named('more-dishes'))
  })

  it('REQ-097: the page has at most one enquiry form', async () => {
    const twoForms = withSections((s) => [
      ...s,
      { ...of(V14_HOME_PAGE, 'enquiry'), anchor: 'enquiry-2' },
    ])
    expect(await fieldError(save(editor, twoForms))).toBe('The page can have one enquiry form.')
  })

  it('REQ-097: a photo category or kitchen video used by any section cannot be deleted', async () => {
    await payload.db.deleteMany({
      collection: 'gallery-categories',
      where: { name: { equals: 'Outdoors' } },
    })
    const category = await payload.create({
      collection: 'gallery-categories',
      data: { name: 'Outdoors' },
      overrideAccess: true,
    })
    const clip = await video()
    const still = await image()
    await save(
      editor,
      withSections((s) => [
        ...s,
        {
          ...of(V14_HOME_PAGE, 'restaurant'),
          anchor: 'outdoors',
          galleryCategory: category.id,
          video: clip.id,
          still: still.id,
        },
      ]),
    )
    for (const [collection, id] of [
      ['gallery-categories', category.id],
      ['media', clip.id],
      ['media', still.id],
    ] as const) {
      await expect(
        payload.delete({ collection, id, overrideAccess: false, user: editor }),
        `${collection} ${id}`,
      ).rejects.toThrow('Home page')
    }
  })
})

describe('REQ-093: each section can be switched off', () => {
  it('REQ-093: the hero and every kind of block have a "Show on page" switch, on unless turned off', async () => {
    const fields = payload.globals.config.find((g) => g.slug === 'home-page')!.fields
    const tabs = (fields[0] as { tabs: { name?: string; fields: Field[] }[] }).tabs
    const hero = tabs.find((t) => t.name === 'hero')!.fields
    const sections = tabs.flatMap((t) => t.fields).find((f) => 'name' in f && f.name === 'sections')
    const blocks = (sections as { blocks: { slug: string; fields: Field[] }[] }).blocks
    expect(blocks.length).toBe(7) // REQ-104 added the big photo
    const parts: [string, Field[]][] = [
      ['hero', hero],
      ...blocks.map((b): [string, Field[]] => [b.slug, b.fields]),
    ]
    for (const [where, list] of parts) {
      const show = list.find((f) => 'name' in f && f.name === 'show') as object | undefined
      expect(show, where).toMatchObject({ type: 'checkbox', defaultValue: true })
    }
    // A block saved before the switch existed counts as on.
    expect(shown({})).toBe(true)
    expect(shown({ show: false })).toBe(false)
    expect(shown(undefined)).toBe(false)
  })

  it('REQ-093: a switched-off block keeps its content and reads back as off', async () => {
    await save(
      editor,
      page((p) => Object.assign(of(p, 'team'), { show: false })),
    )
    const read = await payload.findGlobal({ slug: 'home-page' })
    expect(of(read, 'team').show).toBe(false)
    expect(of(read, 'team').heading).toBe(of(V14_HOME_PAGE, 'team').heading)
    expect([...hiddenAnchors(read)]).toEqual(['team'])
  })

  it('REQ-093: links to a switched-off section are recognised, others are not', () => {
    const hidden = new Set(['team'])
    for (const link of ['/#team', '#team', ' /#team '])
      expect(leadsToHidden(link, hidden), link).toBe(true)
    for (const link of ['/#dishes', '/team', 'tel:+919526448899', '/#team-2', '', null])
      expect(leadsToHidden(link, hidden), String(link)).toBe(false)
  })
})

describe('REQ-094: every button spot is a list', () => {
  const b = (label: string, style = 'filled') => ({ label, link: '/#dishes', style })

  it('REQ-094: the hero and careers take up to two buttons each, in the editors’ order and styles', async () => {
    await save(
      editor,
      page((p) => {
        p.hero.buttons = [b('First', 'outline'), b('Second', 'text')] as never
        of(p, 'careers').buttons = [b('One'), b('Two', 'outline')] as never
      }),
    )
    const read = await payload.findGlobal({ slug: 'home-page' })
    expect(read.hero?.buttons?.map((x) => [x.label, x.style])).toEqual([
      ['First', 'outline'],
      ['Second', 'text'],
    ])
    expect(of(read, 'careers').buttons?.map((x) => x.style)).toEqual(['filled', 'outline'])
    await expect(
      save(
        editor,
        page((p) => (p.hero.buttons = [b('1'), b('2'), b('3')] as never)),
      ),
    ).rejects.toThrow()
    await expect(
      save(
        editor,
        page((p) => (of(p, 'careers').buttons = [b('1'), b('2'), b('3')] as never)),
      ),
    ).rejects.toThrow()
  })

  it('REQ-094: a new button is filled unless another style is chosen; others are refused', async () => {
    await save(
      editor,
      page((p) => (p.hero.buttons = [{ label: 'Menu', link: '/#dishes' }] as never)),
    )
    expect((await payload.findGlobal({ slug: 'home-page' })).hero?.buttons?.[0]?.style).toBe(
      'filled',
    )
    await expect(
      save(
        editor,
        page((p) => (p.hero.buttons = [b('Menu', 'huge')] as never)),
      ),
    ).rejects.toThrow()
  })
})

describe('REQ-096: UI review changes the CMS feeds', () => {
  it('REQ-096: the Banquets column has its own short facts, like Catering (U3)', async () => {
    const fact = (n: number) => ({ label: `L${n}`, value: `Value ${n}` })
    await save(
      editor,
      page((p) => (of(p, 'events').banquets!.facts = [fact(1)])),
    )
    const read = await payload.findGlobal({ slug: 'home-page' })
    expect(of(read, 'events').banquets?.facts?.map((f) => f.value)).toEqual(['Value 1'])
    await expect(
      save(
        editor,
        page((p) => (of(p, 'events').banquets!.facts = [1, 2, 3, 4, 5].map(fact))),
      ),
    ).rejects.toThrow()
  })

  it('REQ-096: hours read "midnight" wherever the page passes the word (U2)', () => {
    const location = {
      hours: [{ days: DAYS.map((d) => d.value), opens: '11:30', closes: '00:00' }],
    } as unknown as Location
    const words = { everyDay: 'Every day', until: 'to' }
    expect(hoursLines(location, words, 'midnight')).toEqual([
      { days: 'Every day', times: '11:30 am to midnight' },
    ])
    expect(hoursLines(location, words)[0].times).toBe('11:30 am to 12:00 am')
  })
})

describe('REQ-104: a plain hero and a big photo section (Q209a–Q213a)', () => {
  const withPhoto = (photo: Media, anchor?: string) =>
    page((p) => {
      ;(p.sections as unknown[]).unshift({ blockType: 'photo', photo: photo.id, anchor })
    })

  it('REQ-104: the hero needs no image, and its background is cream or dark green', async () => {
    await save(
      editor,
      page((p) => Object.assign(p.hero, { media: null, background: 'green' })),
    )
    const read = await payload.findGlobal({ slug: 'home-page' })
    expect(read.hero?.background).toBe('green')
    expect(heroLook(read.hero)).toEqual({ photo: false, green: true, headerOver: true })
    await expect(
      save(
        editor,
        page((p) => Object.assign(p.hero, { background: 'purple' })),
      ),
    ).rejects.toThrow()
  })

  it('REQ-104: a hero with a photo shows the photo, whatever its background', () => {
    expect(heroLook({ media: 'x', background: 'green' })).toEqual({
      photo: true,
      green: false,
      headerOver: true,
    })
    expect(heroLook({ background: 'cream' }).headerOver).toBe(false)
    expect(heroLook({ background: 'green', show: false }).headerOver).toBe(false)
  })

  it('REQ-104: a big photo section holds one image, with an optional link name', async () => {
    const photo = await image()
    await save(editor, withPhoto(photo))
    await save(editor, withPhoto(photo, 'facade'))
    const read = await payload.findGlobal({ slug: 'home-page', depth: 0 })
    expect(read.sections?.[0]).toMatchObject({ blockType: 'photo', photo: photo.id })
    await expect(save(editor, withPhoto(await video()))).rejects.toThrow() // images only
  })

  it('REQ-104: a photo used in a big photo section cannot be deleted', async () => {
    const photo = await image()
    await save(editor, withPhoto(photo))
    await expect(
      payload.delete({ collection: 'media', id: photo.id, overrideAccess: false, user: editor }),
    ).rejects.toThrow()
  })
})
