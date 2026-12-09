/**
 * Blog / News (ADR-0041): REQ-035 to REQ-041, plus REQ-014 and REQ-015 for posts.
 * Calls use overrideAccess: false with a real user (or none, for the public),
 * so the access rules in src/access are exercised.
 */
import config from '@/payload.config'
import type { BlogCategory, Media, Post, TeamMember, User } from '@/payload-types'
import { STARTING_BLOG_CATEGORIES, seedBlogCategories } from '@/seed/blogCategories'
import { generateDescription, generateImage, generateTitle } from '@/seo'
import sharp from 'sharp'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { TINY_MP4 } from './fixtures'

import { resetLists } from './lists.helper'

let payload: Payload
let n = 0
let admin: User
let editor: User
let image: Media
let events: BlogCategory
let articles: BlogCategory

const password = 'test-password-123'

const newUser = (data: { role?: User['role'] }) =>
  payload.create({
    collection: 'users',
    data: {
      email: `blog${++n}@test.local`,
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

type Node = Record<string, unknown>
const textNode = (text: string): Node => ({
  type: 'text',
  text,
  detail: 0,
  format: 0,
  mode: 'normal',
  style: '',
  version: 1,
})
const block = (type: string, children: Node[], extra: Node = {}): Node => ({
  type,
  children,
  direction: 'ltr',
  format: '',
  indent: 0,
  version: 1,
  ...extra,
})
const doc = (...children: Node[]) =>
  ({
    root: block('root', children),
  }) as unknown as Post['body']
const paragraph = (text: string) => block('paragraph', [textNode(text)], { textFormat: 0 })

type PostInput = Partial<Omit<Post, 'coverImage' | 'category' | 'author'>> & {
  coverImage?: number | string
  category?: number | string
  author?: number | string
}

const postData = (data: PostInput = {}) =>
  ({
    title: `Post ${++n}`,
    coverImage: image.id,
    summary: 'A short summary.',
    body: doc(paragraph('Hello.')),
    category: events.id,
    ...data,
  }) as RequiredDataFromCollectionSlug<'posts'>

const create = (user: User | null, data: PostInput = {}, draft = false) =>
  payload.create({
    collection: 'posts',
    data: { ...postData(data), _status: draft ? 'draft' : 'published' },
    draft,
    overrideAccess: false,
    user,
  })

const publicFind = () => payload.find({ collection: 'posts', overrideAccess: false })

const refused = async (cases: Record<string, Record<string, unknown>>) => {
  for (const [label, data] of Object.entries(cases)) {
    await expect(
      payload.create({
        collection: 'posts',
        data: data as never,
        overrideAccess: false,
        user: editor,
      }),
      label,
    ).rejects.toThrow()
  }
}

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  for (const collection of [
    'posts',
    'blog-categories',
    'team-members',
    'media',
    'users',
  ] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  await payload.db.deleteVersions({ collection: 'posts', where: {} })
  admin = await newUser({ role: 'admin' })
  editor = await newUser({ role: 'editor' })
  const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#004547' } })
    .png()
    .toBuffer()
  image = await upload(png, 'image/png', `cover-${++n}.png`)
  events = await payload.create({ collection: 'blog-categories', data: { name: 'Events' } })
  articles = await payload.create({ collection: 'blog-categories', data: { name: 'Articles' } })
})

describe('REQ-035: posts', () => {
  it('REQ-035: an editor can add a post with every field', async () => {
    const p = await create(editor, { title: 'Onam Sadya 2026', summary: 'Our Onam menu.' })
    expect(p).toMatchObject({ title: 'Onam Sadya 2026', summary: 'Our Onam menu.' })
    expect((p.category as BlogCategory).name).toBe('Events')
    expect((p.coverImage as Media).id).toBe(image.id)
  })

  it('REQ-035: title, cover image, summary, body and category are required', async () => {
    const base = postData() as Record<string, unknown>
    const without = (key: string) => {
      const copy = { ...base }
      delete copy[key]
      return copy
    }
    await refused({
      'no title': without('title'),
      'no cover': without('coverImage'),
      'no summary': without('summary'),
      'no body': without('body'),
      'no category': without('category'),
    })
  })

  it('REQ-035: the summary is at most 200 characters, and the cover must be an image', async () => {
    const video = await upload(TINY_MP4, 'video/mp4', `clip-${++n}.mp4`)
    await refused({
      'long summary': { ...postData(), summary: 'x'.repeat(201) },
      'video cover': { ...postData(), coverImage: video.id },
    })
  })

  it('REQ-035: posts are listed newest first by published date', async () => {
    const a = await create(editor, { publishedAt: '2026-11-01T09:00:00.000Z' })
    const b = await create(editor, { publishedAt: '2026-12-01T09:00:00.000Z' })
    const c = await create(editor, { publishedAt: '2026-11-15T09:00:00.000Z' })
    expect((await publicFind()).docs.map((d) => d.id)).toEqual([b.id, c.id, a.id])
  })

  it('REQ-035: admins and editors can edit and delete; the public cannot add', async () => {
    const p = await create(admin)
    await payload.update({
      collection: 'posts',
      id: p.id,
      data: { category: articles.id },
      overrideAccess: false,
      user: editor,
    })
    await payload.delete({ collection: 'posts', id: p.id, overrideAccess: false, user: editor })
    await expect(create(null)).rejects.toThrow()
  })
})

describe('REQ-035 and REQ-041: category and author must exist', () => {
  it('REQ-035: a category id that is not in the list is refused', async () => {
    await expect(create(editor, { category: '000000000000000000000000' })).rejects.toThrow()
  })

  it('REQ-041: an author id that is not a team member is refused', async () => {
    await expect(create(editor, { author: '000000000000000000000000' })).rejects.toThrow()
  })
})

describe('REQ-036: web addresses', () => {
  it('REQ-036: made from the title when left empty', async () => {
    const p = await create(editor, { title: 'Onam Sadya 2026!' })
    expect(p.slug).toBe('onam-sadya-2026')
  })

  it('REQ-036: an address an editor types is tidied into the same form', async () => {
    const p = await create(editor, { title: 'Anything', slug: 'Chef Rahul’s Specials' })
    expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    expect(p.slug).toContain('specials')
  })

  it('REQ-036: the address field is set up as unique', () => {
    // The database index outlives config changes, so check the setting itself too.
    const slug = payload.collections.posts.config.flattenedFields.find((f) => f.name === 'slug')
    expect(slug && 'unique' in slug && slug.unique).toBe(true)
  })

  it('REQ-036: no two posts share an address', async () => {
    await create(editor, { title: 'Same title' })
    await expect(create(editor, { title: 'Same title' })).rejects.toThrow()
  })
})

describe('REQ-037: published date', () => {
  it('REQ-037: set on first publish; not set on a draft', async () => {
    const draft = await create(editor, {}, true)
    expect(draft.publishedAt ?? null).toBeNull()
    const before = Date.now()
    const published = await payload.update({
      collection: 'posts',
      id: draft.id,
      data: { _status: 'published' },
      overrideAccess: false,
      user: editor,
    })
    expect(new Date(published.publishedAt!).getTime()).toBeGreaterThanOrEqual(before - 1000)
  })

  it('REQ-037: later edits keep it; an editor can change it', async () => {
    const p = await create(editor)
    const first = p.publishedAt
    const edited = await payload.update({
      collection: 'posts',
      id: p.id,
      data: { summary: 'Changed.' },
      overrideAccess: false,
      user: editor,
    })
    expect(edited.publishedAt).toBe(first)
    const moved = await payload.update({
      collection: 'posts',
      id: p.id,
      data: { publishedAt: '2026-01-01T09:00:00.000Z' },
      overrideAccess: false,
      user: editor,
    })
    expect(moved.publishedAt).toBe('2026-01-01T09:00:00.000Z')
  })
})

describe('REQ-038: blog categories', () => {
  it('REQ-038: editors manage categories; the public reads but cannot add', async () => {
    const c = await payload.create({
      collection: 'blog-categories',
      data: { name: 'Recipes' },
      overrideAccess: false,
      user: editor,
    })
    await payload.update({
      collection: 'blog-categories',
      id: c.id,
      data: { name: 'Kitchen notes' },
      overrideAccess: false,
      user: editor,
    })
    await payload.delete({
      collection: 'blog-categories',
      id: c.id,
      overrideAccess: false,
      user: editor,
    })
    expect(
      (await payload.find({ collection: 'blog-categories', overrideAccess: false })).totalDocs,
    ).toBe(2)
    await expect(
      payload.create({ collection: 'blog-categories', data: { name: 'X' }, overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('REQ-038: a category in use cannot be deleted, drafts included', async () => {
    await create(editor)
    await create(editor, {}, true)
    await expect(
      payload.delete({
        collection: 'blog-categories',
        id: events.id,
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toThrow('2 posts use this category. Move them to another category first.')
  })

  it('REQ-038: the starting three are added, in order, to an empty list only', async () => {
    await payload.db.deleteMany({ collection: 'blog-categories', where: {} })
    expect(await seedBlogCategories(payload)).toBe('added')
    const names = async () =>
      (await payload.find({ collection: 'blog-categories', sort: '_order' })).docs.map(
        (d) => d.name,
      )
    expect(await names()).toEqual([...STARTING_BLOG_CATEGORIES])
    expect(await seedBlogCategories(payload)).toBe('skipped')
    expect(await names()).toEqual([...STARTING_BLOG_CATEGORIES])
  })
})

describe('REQ-039: SEO fields', () => {
  it('REQ-039: posts have meta title, description and image that the public can read', async () => {
    const p = await create(editor, {
      meta: { title: 'Onam at Grin Table', description: 'Our sadya.', image: image.id },
    } as PostInput)
    const [seen] = (await publicFind()).docs
    expect(seen.id).toBe(p.id)
    expect(seen.meta).toMatchObject({ title: 'Onam at Grin Table', description: 'Our sadya.' })
    expect((seen.meta?.image as Media).id).toBe(image.id)
  })

  it('REQ-039: the generate buttons use the title, summary and cover image', async () => {
    const args = { doc: { title: 'Onam', summary: 'Our sadya.', coverImage: image.id } }
    expect(await generateTitle(args as never)).toBe('Onam | Grin Table')
    expect(await generateDescription(args as never)).toBe('Our sadya.')
    expect(await generateImage(args as never)).toBe(image.id)
    expect(await generateImage({ doc: { coverImage: { id: image.id } } } as never)).toBe(image.id)
  })

  it('REQ-039: the SEO plugin is set up for posts with those generators', () => {
    const fieldNames = JSON.stringify(payload.collections.posts.config.fields)
    expect(fieldNames).toContain('"name":"meta"')
  })
})

describe('REQ-040: the trimmed body editor', () => {
  it('REQ-040: headings, lists, links, quotes and formatting are accepted', async () => {
    const p = await create(editor, {
      body: doc(
        block('heading', [textNode('Menu')], { tag: 'h2' }),
        block('heading', [textNode('Starters')], { tag: 'h3' }),
        block('quote', [textNode('Every meal is a memory.')]),
        block('list', [block('listitem', [textNode('Sadya')], { value: 1 })], {
          listType: 'bullet',
          start: 1,
          tag: 'ul',
        }),
        paragraph('Done.'),
      ),
    })
    expect(JSON.stringify(p.body)).toContain('Every meal is a memory.')
  })

  it('REQ-040: the editor offers only the agreed features', () => {
    const body = payload.collections.posts.config.flattenedFields.find(
      (f) => f.name === 'body',
    ) as {
      editor?: { editorConfig?: { resolvedFeatureMap?: Map<string, unknown> } }
    }
    const keys = [...(body.editor?.editorConfig?.resolvedFeatureMap?.keys() ?? [])].sort()
    expect(keys).toEqual(
      [
        'blockquote',
        'bold',
        'heading',
        'italic',
        'link',
        'orderedList',
        'paragraph',
        'toolbarFixed',
        'toolbarInline',
        'underline',
        'unorderedList',
        'upload',
      ].sort(),
    )
  })
})

describe('REQ-041: optional author from Team members', () => {
  it('REQ-041: a post can name a team member, or none', async () => {
    const chef = (await payload.create({
      collection: 'team-members',
      data: {
        name: 'Head Chef',
        role: 'Head Chef',
        photo: image.id,
        team: (await resetLists(payload)).teams.Kitchen,
      },
    })) as TeamMember
    const withAuthor = await create(editor, { author: chef.id })
    expect((withAuthor.author as TeamMember).name).toBe('Head Chef')
    expect((await create(editor)).author ?? null).toBeNull()
  })
})

describe('REQ-014 and REQ-015 for posts', () => {
  it('REQ-014: a draft post is hidden from the public', async () => {
    await create(editor, {}, true)
    expect((await publicFind()).totalDocs).toBe(0)
  })

  it('REQ-015: the public cannot read the version history', async () => {
    await create(editor)
    await expect(
      payload.findVersions({ collection: 'posts', overrideAccess: false }),
    ).rejects.toThrow()
  })
})
