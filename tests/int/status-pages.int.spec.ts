import { readFileSync } from 'node:fs'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { PAGE_WORDS } from '@/globals/pageWordsText'
import { pageLink } from '@/site/format'
import { FrameWords } from '@/site/components/FrameWords'
import { StatusPage } from '@/site/components/StatusPage'

// The pages run outside Next here: the router hooks get stand-ins.
let path = '/no-such-page'
vi.mock('next/navigation', async (real) => ({
  ...(await real<typeof import('next/navigation')>()),
  usePathname: () => path,
  useRouter: () => ({ refresh: () => {} }),
}))

const render = (node: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(node)

describe('REQ-100: "page not found" answers 404 inside the site', () => {
  it('REQ-100: any address without a page is sent to "page not found" (Q237a)', async () => {
    const { default: Missing } = await import('@/app/(frontend)/[...missing]/page')
    let digest = ''
    try {
      Missing()
    } catch (e) {
      digest = String((e as { digest?: string }).digest)
    }
    expect(digest).toMatch(/;404$/)
  })

  it('REQ-100: the message has one heading, the words and the buttons; the emblem is decoration', () => {
    const html = render(
      createElement(
        StatusPage,
        { emblem: { url: '/e.svg', alt: 'Emblem' }, title: 'Lost', text: 'Not here.' },
        createElement('a', { href: '/' }, 'Home'),
      ),
    )
    expect(html.match(/<h1/g)).toHaveLength(1)
    expect(html).toContain('>Lost</h1>')
    expect(html).toContain('Not here.')
    expect(html).toContain('<a href="/">Home</a>')
    expect(html).toMatch(/<img[^>]*alt=""[^>]*aria-hidden="true"/)
  })

  it('REQ-100: the header and footer links lead home from any other page, and stay in place at home', () => {
    expect(pageLink('/#dishes', false)).toBe('/#dishes')
    expect(pageLink('/#dishes', true)).toBe('#dishes')
    expect(pageLink('/#dishes')).toBe('#dishes')
    expect(pageLink('https://example.com', false)).toBe('https://example.com')
  })

  it('REQ-100: the footer’s links use the page they are on', async () => {
    const { PageLink } = await import('@/site/components/PageLink')
    path = '/no-such-page'
    expect(render(createElement(PageLink, { link: '/#team' }, 'Team'))).toContain('href="/#team"')
    path = '/'
    expect(render(createElement(PageLink, { link: '/#team' }, 'Team'))).toContain('href="#team"')
    path = '/no-such-page'
  })
})

describe('REQ-100: "something went wrong"', () => {
  const words = {
    errorTitle: 'Oops (from the CMS)',
    errorText: 'Edited text.',
    tryAgain: 'Again',
    backHome: 'Home please',
  }

  it('REQ-100: inside the frame, it uses the CMS words handed down, with Try again and Back to home (Q238a)', async () => {
    const { default: PageError } = await import('@/app/(frontend)/error')
    const page = createElement(PageError, { error: new Error('x'), reset: () => {} })
    const html = render(createElement(FrameWords, { value: { words, emblem: null } }, page))
    for (const w of Object.values(words)) expect(html).toContain(w)
    expect(html).toContain('<button class="btn btn-primary" type="button">Again</button>')
    expect(html).toContain('href="/"')
  })

  it('REQ-100: with nothing handed down, it falls back to the words each field starts with', async () => {
    const { default: PageError } = await import('@/app/(frontend)/error')
    const html = render(createElement(PageError, { error: new Error('x'), reset: () => {} }))
    expect(html).toContain(PAGE_WORDS.shared.errorTitle)
    expect(html).toContain(PAGE_WORDS.shared.tryAgain)
  })

  it('REQ-100: if the frame itself fails, a stand-alone page with the starting words (Q239a)', async () => {
    const { default: GlobalError } = await import('@/app/global-error')
    const html = render(createElement(GlobalError, { error: new Error('x'), reset: () => {} }))
    expect(html).toMatch(/^<html lang="en-IN">/)
    for (const w of ['errorTitle', 'errorText', 'tryAgain', 'backHome'] as const)
      expect(html).toContain(PAGE_WORDS.shared[w])
    expect(html).toContain('<title>')
  })

  it('REQ-100: the stand-alone page reads nothing from the CMS or the database, since they may be down', () => {
    const source = readFileSync('src/app/global-error.tsx', 'utf8')
    const imports = [...source.matchAll(/^import\b[^'"]*['"]([^'"]+)['"]/gm)].map((m) => m[1])
    expect(imports).toEqual(['@/globals/pageWordsText'])
    expect(readFileSync('src/globals/pageWordsText.ts', 'utf8')).not.toMatch(/^import /m)
  })
})
