import { getPayload } from 'payload'
import config from '@/payload.config'
import { describe, expect, it } from 'vitest'

import { jsonLd, structuredData } from '@/lib/structuredData'
import type { Location } from '@/payload-types'

const base = new URL('https://www.grin-table.test')
const place = (over: Partial<Location> = {}) =>
  ({
    id: 'loc1',
    name: 'Perinthalmanna',
    status: 'open',
    address: {
      street: 'Central Plaza, Bypass Road',
      town: 'Perinthalmanna',
      state: 'Kerala',
      pinCode: '679322',
    },
    mapUrl: 'https://maps.example/x',
    latitude: 10.98,
    longitude: 76.22,
    phones: ['+91 95264 48899', '+91 95624 48877'],
    email: null,
    hours: [{ days: ['mon', 'sun'], opens: '11:30', closes: '00:00' }],
    links: [{ platform: 'p1', url: 'https://zomato.example/gt' }],
    ...over,
  }) as Location

const details = {
  restaurantName: 'Grin Table',
  cuisines: [{ id: 'c1', name: 'Malabar' }] as never,
  priceRange: '₹₹',
  socialLinks: [{ platform: 's1', url: 'https://instagram.example/gt' }] as never,
}
const build = (d = details, locations = [place()]) =>
  structuredData({
    details: d,
    locations,
    base,
    logo: 'https://www.grin-table.test/l.svg',
    image: null,
  })

describe('REQ-105: structured data for search engines, from the CMS only (Q225a–Q228)', () => {
  it('REQ-105: a WebSite and one Restaurant per open location, from the CMS data', () => {
    const [site, r] = build() as Record<string, unknown>[]
    expect(site).toMatchObject({
      '@type': 'WebSite',
      name: 'Grin Table',
      url: 'https://www.grin-table.test/',
    })
    expect(r).toMatchObject({
      '@type': 'Restaurant',
      name: 'Grin Table',
      telephone: '+91 95264 48899',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Central Plaza, Bypass Road',
        addressLocality: 'Perinthalmanna',
        addressRegion: 'Kerala',
        postalCode: '679322',
      },
      geo: { latitude: 10.98, longitude: 76.22 },
      hasMap: 'https://maps.example/x',
      servesCuisine: ['Malabar'],
      priceRange: '₹₹',
      sameAs: ['https://instagram.example/gt', 'https://zomato.example/gt'],
      openingHoursSpecification: [
        {
          dayOfWeek: ['https://schema.org/Monday', 'https://schema.org/Sunday'],
          opens: '11:30',
          closes: '00:00',
        },
      ],
    })
  })

  it('REQ-105: nothing is sent for an empty field, and nothing at all without a restaurant name', () => {
    const r = build({ ...details, cuisines: [] as never, priceRange: '' }, [
      place({ email: '', latitude: null, mapUrl: null }),
    ])[1]
    for (const key of ['servesCuisine', 'priceRange', 'email', 'geo', 'hasMap', 'image'])
      expect(r, key).not.toHaveProperty(key)
    expect(build({ ...details, restaurantName: '  ' })).toEqual([])
  })

  it('REQ-105: a coming-soon location is left out; with two open, each is named by its place', () => {
    expect(build(details, [place(), place({ id: 'l2', status: 'coming-soon' })])).toHaveLength(2)
    const names = build(details, [place(), place({ id: 'l2', name: 'Kochi' })]).map(
      (x) => (x as { name: string }).name,
    )
    expect(names).toEqual(['Grin Table', 'Grin Table, Perinthalmanna', 'Grin Table, Kochi'])
  })

  it('REQ-105: CMS text cannot break out of the script tag', () => {
    const out = jsonLd(build({ ...details, restaurantName: '</script><b>x' }))
    expect(out).not.toContain('</script>')
    expect(JSON.parse(out)['@graph'][0].name).toBe('</script><b>x')
  })
})

describe('REQ-105: cuisines are an editable list (Q226a)', () => {
  it('REQ-105: a cuisine picked on Site details cannot be deleted; an unused one can', async () => {
    const payload = await getPayload({ config: await config })
    const used = await payload.create({
      collection: 'cuisines',
      data: { name: `Malabar ${Date.now()}` },
    })
    const spare = await payload.create({
      collection: 'cuisines',
      data: { name: `Spare ${Date.now()}` },
    })
    await payload.updateGlobal({ slug: 'site-details', data: { cuisines: [used.id] } })
    await expect(payload.delete({ collection: 'cuisines', id: used.id })).rejects.toThrow(
      /Site details use this cuisine/,
    )
    await payload.delete({ collection: 'cuisines', id: spare.id })
    await payload.updateGlobal({ slug: 'site-details', data: { cuisines: [] } })
    await payload.delete({ collection: 'cuisines', id: used.id })
  })
})
