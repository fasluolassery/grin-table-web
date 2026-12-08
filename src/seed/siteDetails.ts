import type { Payload } from 'payload'

/**
 * ADR-0040 Q66, Q67.5: Perinthalmanna's confirmed details, from client/grin-table-data.md
 * (checked 23 Nov 2026). Opening hours are left out until the client confirms them.
 */
export const PERINTHALMANNA = {
  name: 'Perinthalmanna',
  status: 'open',
  address:
    'Central Plaza, Bypass Road\nNear Nesto Hypermarket\nPerinthalmanna, Malappuram\nKerala 679322',
  mapUrl: 'https://maps.app.goo.gl/SGS6vVzbXVXqYn8y5',
  latitude: 10.9845429,
  longitude: 76.2217693,
  phones: ['+91 95264 48899', '+91 95624 48877'],
  links: [
    {
      platform: 'zomato',
      url: 'https://www.zomato.com/perinthalmanna/grin-table-perintalmanna-locality-perintalmanna/order',
    },
  ],
} as const

export const INSTAGRAM = {
  platform: 'instagram',
  url: 'https://www.instagram.com/grintable_restaurant/',
} as const

type Result = { location: 'added' | 'skipped'; socialLinks: 'added' | 'skipped' }

/** REQ-034: fills in only what is still empty, so it never overwrites an editor's changes. */
export const seedSiteDetails = async (payload: Payload): Promise<Result> => {
  const result: Result = { location: 'skipped', socialLinks: 'skipped' }

  const { totalDocs } = await payload.count({ collection: 'locations' })
  if (totalDocs === 0) {
    await payload.create({
      collection: 'locations',
      data: {
        ...PERINTHALMANNA,
        phones: [...PERINTHALMANNA.phones],
        links: [...PERINTHALMANNA.links],
      },
    })
    result.location = 'added'
  }

  const details = await payload.findGlobal({ slug: 'site-details' })
  if (!details.socialLinks?.length) {
    await payload.updateGlobal({ slug: 'site-details', data: { socialLinks: [{ ...INSTAGRAM }] } })
    result.socialLinks = 'added'
  }

  return result
}
