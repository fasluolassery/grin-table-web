import { getPayload, type Payload } from 'payload'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import config from '@/payload.config'
import { PAGE_WORDS } from '@/globals/pageWordsText'
import { PRIVACY_PATH, siteUrl, sitemapFor } from '@/lib/seo'
import { paragraphs } from '@/lib/text'
import { PRIVACY_DRAFT, seedPrivacyPage } from '@/seed/privacyPage'
import type { User } from '@/payload-types'

// Visitors, not preview: the page reads the published privacy page only.
vi.mock('@/site/preview', () => ({ isPreview: async () => false }))
vi.mock('next/navigation', async (real) => ({
  ...(await real<typeof import('next/navigation')>()),
  usePathname: () => '/privacy',
}))

let payload: Payload
let editor: User

const readAs = (user: User | null, draft: boolean) =>
  payload.findGlobal({ slug: 'privacy-page', draft, overrideAccess: false, user })

/** The privacy page as if never saved: its record and every version gone. */
async function reset() {
  const db = payload.db as unknown as {
    globals: { deleteMany: (q: object) => Promise<unknown> }
    versions: Record<string, { deleteMany: (q: object) => Promise<unknown> }>
  }
  await db.globals.deleteMany({ globalType: 'privacy-page' })
  await db.versions['privacy-page'].deleteMany({})
}

const publish = () =>
  payload.updateGlobal({ slug: 'privacy-page', data: { ...PRIVACY_DRAFT, _status: 'published' } })

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  await reset()
  await payload.db.deleteMany({ collection: 'users', where: {} })
  editor = (await payload.create({
    collection: 'users',
    data: { email: `ed-${Date.now()}@test.local`, password: 'test-password-123', role: 'editor' },
    overrideAccess: true,
  })) as User
})

describe('REQ-102: the privacy page (Q245a, Q246a, Q248a)', () => {
  it('REQ-102: the starting text is saved as a draft only, once, and is not live', async () => {
    expect(await seedPrivacyPage(payload)).toBe('added')
    expect(await seedPrivacyPage(payload)).toBe('skipped')
    expect((await readAs(null, false)).title).toBeFalsy()
    expect((await readAs(null, true)).title).toBeFalsy() // visitors never read the draft
    const draft = await readAs(editor, true)
    expect(draft.title).toBe(PRIVACY_DRAFT.title)
    expect(draft.parts).toHaveLength(PRIVACY_DRAFT.parts.length)
  })

  it('REQ-102: until it is published, /privacy answers 404', async () => {
    await seedPrivacyPage(payload)
    const { default: Privacy } = await import('@/app/(frontend)/privacy/page')
    let digest = ''
    try {
      await Privacy()
    } catch (e) {
      digest = String((e as { digest?: string }).digest)
    }
    expect(digest).toMatch(/;404$/)
  })

  it('REQ-102: once published, it shows the heading, then each part with its paragraphs', async () => {
    await publish()
    const { default: Privacy, generateMetadata } = await import('@/app/(frontend)/privacy/page')
    const html = renderToStaticMarkup(await Privacy())
    expect(html.match(/<h1/g)).toHaveLength(1)
    expect(html).toContain(`>${PRIVACY_DRAFT.title}</h1>`)
    expect(html.match(/<h2/g)).toHaveLength(PRIVACY_DRAFT.parts.length)
    // "What we collect" has two paragraphs.
    expect(html).toContain('</p><p>We also keep a one-way code')
    expect(await generateMetadata()).toMatchObject({
      title: PRIVACY_DRAFT.title,
      description: PRIVACY_DRAFT.summary,
      alternates: { canonical: PRIVACY_PATH },
    })
  })

  it('REQ-102: a page needs a heading and at least one part, each with a heading and text', async () => {
    await expect(
      payload.updateGlobal({ slug: 'privacy-page', data: { title: 'Privacy', parts: [] } }),
    ).rejects.toThrow()
    await expect(
      payload.updateGlobal({
        slug: 'privacy-page',
        data: { title: 'Privacy', parts: [{ heading: 'Cookies', text: '' }] },
      }),
    ).rejects.toThrow()
  })

  it('REQ-102: only signed-in staff can change it', async () => {
    await expect(
      payload.updateGlobal({
        slug: 'privacy-page',
        data: { ...PRIVACY_DRAFT },
        overrideAccess: false,
        user: null,
      }),
    ).rejects.toThrow()
  })

  it('REQ-102: a blank line starts a new paragraph; single line breaks stay inside one', () => {
    expect(paragraphs('One\ntwo.\n\nThree.\r\n\r\n\n  \nFour.')).toEqual([
      'One two.',
      'Three.',
      'Four.',
    ])
    expect(paragraphs('')).toEqual([])
    expect(paragraphs(null)).toEqual([])
  })
})

describe('REQ-102: links to the privacy page (Q247b)', () => {
  const site = (companyName: string | null) =>
    ({
      header: { links: [] },
      details: { companyName, socialLinks: [], logo: null },
      page: { shared: PAGE_WORDS.shared },
      location: undefined,
    }) as never

  it('REQ-102: the footer links to it only once it is published', async () => {
    const { Footer } = await import('@/site/components/Footer')
    const shown = renderToStaticMarkup(createElement(Footer, { site: site('X'), privacy: true }))
    expect(shown).toContain(`<a href="/privacy">${PAGE_WORDS.shared.privacyLink}</a>`)
    const hidden = renderToStaticMarkup(createElement(Footer, { site: site('X'), privacy: false }))
    expect(hidden).not.toContain('/privacy')
    const noName = renderToStaticMarkup(createElement(Footer, { site: site(null), privacy: true }))
    expect(noName).toContain('href="/privacy"')
  })

  it('REQ-102: the sitemap lists it on the real address, once published', () => {
    const live = siteUrl('https://www.grin-table.test')
    const urls = (privacy?: { lastModified?: string }) =>
      sitemapFor('www.grin-table.test', undefined, live, privacy).map((e) => e.url)
    expect(urls()).toEqual(['https://www.grin-table.test/'])
    expect(urls({})).toEqual([
      'https://www.grin-table.test/',
      'https://www.grin-table.test/privacy',
    ])
    expect(sitemapFor('localhost:3001', undefined, live, {})).toEqual([])
  })
})
