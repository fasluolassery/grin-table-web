/**
 * Admin branding (ADR-0046): REQ-051, REQ-052 and REQ-059.
 */
import { GET } from '@/app/(payload)/brand-icon/route'
import { getBrandLogos } from '@/components/admin/brandLogos'
import config from '@/payload.config'
import type { Media } from '@/payload-types'
import { getPayload, type Payload } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

let payload: Payload
let n = 0
let light: Media
let dark: Media

const svg = (alt: string) => {
  const data = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><rect width="24" height="24"/></svg>',
  )
  return payload.create({
    collection: 'media',
    data: { alt },
    file: { data, mimetype: 'image/svg+xml', name: `logo-${++n}.svg`, size: data.length },
  })
}

const setLogos = (onLight: Media | null, onDark: Media | null) =>
  payload.updateGlobal({
    slug: 'site-details',
    data: {
      logo: {
        onLight: onLight?.id ?? null,
        onDark: onDark?.id ?? null,
        emblem: null, // REQ-083: the emblem would replace the logo as tab icon
        compactOnDark: null,
        compactOnLight: null,
      },
    },
  })

const icon = (query = '') => GET(new Request(`http://localhost:3001/brand-icon${query}`))

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  await payload.db.deleteMany({ collection: 'media', where: {} })
  light = await svg('Logo for light')
  dark = await svg('Logo for dark')
  await setLogos(null, null)
})

describe('REQ-051: the admin shows the logo uploaded in Site details', () => {
  it('REQ-051: the sign-in page and menu use Grin Table components, not Payload’s', () => {
    const graphics = payload.config.admin.components?.graphics
    expect(graphics?.Logo).toBe('@/components/admin/BrandGraphics#BrandLogo')
    expect(graphics?.Icon).toBe('@/components/admin/BrandGraphics#BrandIcon')
  })

  it('REQ-051: light mode uses the light-background logo, dark mode the dark one', async () => {
    await setLogos(light, dark)
    const logos = await getBrandLogos(payload)
    expect(logos.light).toEqual({ url: light.url, alt: 'Logo for light' })
    expect(logos.dark).toEqual({ url: dark.url, alt: 'Logo for dark' })
  })

  it('REQ-051: if only one logo is uploaded, it is used in both modes', async () => {
    await setLogos(null, dark)
    expect((await getBrandLogos(payload)).light?.url).toBe(dark.url)
    await setLogos(light, null)
    expect((await getBrandLogos(payload)).dark?.url).toBe(light.url)
  })

  it('REQ-051: with no logo uploaded, nothing is returned (Payload’s own logo shows)', async () => {
    expect(await getBrandLogos(payload)).toEqual({ light: null, dark: null })
  })
})

describe('REQ-052: the browser tab shows Grin Table', () => {
  it('REQ-052: the tab title ends with "GrinTable"', () => {
    expect(payload.config.admin.meta?.titleSuffix).toBe(' - GrinTable')
  })

  it('REQ-052: the tab icon is the uploaded logo, light or dark, not cached', async () => {
    await setLogos(light, dark)
    const asked: string[] = []
    const realFetch = globalThis.fetch
    globalThis.fetch = (async (url: URL | string) => {
      asked.push(new URL(String(url)).pathname)
      return new Response('<svg/>', { headers: { 'content-type': 'image/svg+xml' } })
    }) as typeof fetch
    try {
      const res = await icon()
      expect(res.status).toBe(200)
      expect(res.headers.get('content-type')).toBe('image/svg+xml')
      expect(res.headers.get('cache-control')).toBe('no-cache')
      await icon('?scheme=dark')
    } finally {
      globalThis.fetch = realFetch
    }
    expect(asked).toEqual([light.url, dark.url])
  })

  it('REQ-052: with no logo uploaded, the tab icon is not found', async () => {
    expect((await icon()).status).toBe(404)
  })
})

describe('REQ-059: the theme follows each person', () => {
  it('REQ-059: no theme is forced; light and dark are both offered', () => {
    expect(payload.config.admin.theme ?? 'all').toBe('all')
  })
})
