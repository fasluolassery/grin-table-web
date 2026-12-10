import { describe, expect, it } from 'vitest'

import { canIndex, PRIVATE_PATHS, requestHost, robotsFor, siteUrl, sitemapFor } from '@/lib/seo'

const live = siteUrl('https://www.grin-table.test')
const h = (entries: Record<string, string>) => new Headers(entries)

describe('REQ-099: indexed only on the real address (Q223a)', () => {
  it('REQ-099: the real address may be indexed', () => {
    expect(canIndex('www.grin-table.test', live)).toBe(true)
    expect(canIndex('WWW.Grin-Table.test', live)).toBe(true)
  })

  it('REQ-099: localhost, a staging copy, or no address set: never indexed', () => {
    expect(canIndex('localhost:3001', live)).toBe(false)
    expect(canIndex('grin-table.test', live)).toBe(false)
    expect(canIndex('staging.grin-table.test', live)).toBe(false)
    expect(canIndex('www.grin-table.test', null)).toBe(false)
    expect(canIndex('', live)).toBe(false)
    expect(siteUrl('')).toBeNull()
    expect(siteUrl('not a url')).toBeNull()
    expect(siteUrl('ftp://www.grin-table.test')).toBeNull()
  })

  it('REQ-099: the host comes from the proxy when there is one', () => {
    expect(
      requestHost(h({ host: 'internal:3000', 'x-forwarded-host': 'www.grin-table.test' })),
    ).toBe('www.grin-table.test')
    expect(requestHost(h({ host: 'localhost:3001' }))).toBe('localhost:3001')
  })

  it('REQ-099: robots.txt invites crawlers on the real address, keeps the CMS out, and names the sitemap', () => {
    const r = robotsFor('www.grin-table.test', live)
    expect(r.rules).toEqual({ userAgent: '*', allow: '/', disallow: PRIVATE_PATHS })
    expect(PRIVATE_PATHS).toEqual(expect.arrayContaining(['/admin', '/api', '/preview']))
    expect(r.sitemap).toBe('https://www.grin-table.test/sitemap.xml')
  })

  it('REQ-099: robots.txt everywhere else turns every crawler away', () => {
    expect(robotsFor('localhost:3001', live).rules).toEqual({ userAgent: '*', disallow: '/' })
    expect(robotsFor('localhost:3001', live).sitemap).toBeUndefined()
  })

  it('REQ-099: the sitemap lists the home page on the real address only', () => {
    const at = '2026-12-10T10:00:00.000Z'
    expect(sitemapFor('www.grin-table.test', at, live)).toEqual([
      {
        url: 'https://www.grin-table.test/',
        lastModified: at,
        changeFrequency: 'weekly',
        priority: 1,
      },
    ])
    expect(sitemapFor('localhost:3001', at, live)).toEqual([])
  })
})
