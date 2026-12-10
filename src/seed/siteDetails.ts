import type { Payload } from 'payload'

import { findListItem, seedLists } from './lists'

/**
 * ADR-0040 Q66, Q67.5: Perinthalmanna's confirmed details, from client/grin-table-data.md
 * (checked 23 Nov 2026). Opening hours: see HOURS below.
 */
export const PERINTHALMANNA = {
  name: 'Perinthalmanna',
  status: 'open',
  // REQ-109: in parts
  address: {
    street: 'Central Plaza, Bypass Road\nNear Nesto Hypermarket',
    town: 'Perinthalmanna',
    state: 'Kerala',
    pinCode: '679322',
  },
  mapUrl: 'https://maps.app.goo.gl/SGS6vVzbXVXqYn8y5',
  latitude: 10.9845429,
  longitude: 76.2217693,
  phones: ['+91 95264 48899', '+91 95624 48877'],
  links: [
    {
      platform: 'Zomato', // a name in the Branch link platforms list (ADR-0042)
      url: 'https://www.zomato.com/perinthalmanna/grin-table-perintalmanna-locality-perintalmanna/order',
    },
  ],
} as const

/**
 * ADR-0049 Q98a: every day, 11:30 to midnight, as shown on Jafer's live v14
 * (approved by the owner's head, 9 Dec 2026). 00:00 means midnight.
 */
export const HOURS = [
  { days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], opens: '11:30', closes: '00:00' },
] as const

export const INSTAGRAM = {
  platform: 'Instagram', // a name in the Social platforms list (ADR-0042)
  url: 'https://www.instagram.com/grintable_restaurant/',
} as const

/** ADR-0045 Q85: "by Castle Restaurants" is printed on the logo (client/grin-table-data.md, confirmed). */
export const COMPANY_NAME = 'Castle Restaurants'

/** REQ-105 (Q229a): the name Google shows, spelled with a space; the owner's choice on 10 Dec 2026. */
export const RESTAURANT_NAME = 'Grin Table'

type Result = {
  location: 'added' | 'skipped'
  socialLinks: 'added' | 'skipped'
  companyName: 'added' | 'skipped'
  restaurantName: 'added' | 'skipped'
  hours: 'added' | 'skipped'
}

/**
 * REQ-034: fills in only what is still empty, so it never overwrites an editor's changes.
 * Fills the dropdown lists first if they are empty (REQ-045).
 */
export const seedSiteDetails = async (payload: Payload): Promise<Result> => {
  const result: Result = {
    location: 'skipped',
    socialLinks: 'skipped',
    companyName: 'skipped',
    restaurantName: 'skipped',
    hours: 'skipped',
  }

  // The links point at list items, so the lists must exist first (ADR-0042).
  await seedLists(payload)

  const { totalDocs } = await payload.count({ collection: 'locations' })
  if (totalDocs === 0) {
    const links = []
    for (const link of PERINTHALMANNA.links) {
      const platform = await findListItem(payload, 'branch-link-platforms', link.platform)
      if (platform) links.push({ platform, url: link.url })
    }
    await payload.create({
      collection: 'locations',
      data: { ...PERINTHALMANNA, phones: [...PERINTHALMANNA.phones], links },
    })
    result.location = 'added'
  }

  // Q98a: fill Perinthalmanna's hours if they are still empty (also on an existing location).
  const { docs: found } = await payload.find({
    collection: 'locations',
    where: { name: { equals: PERINTHALMANNA.name } },
    limit: 1,
  })
  if (found[0] && !found[0].hours?.length) {
    await payload.update({
      collection: 'locations',
      id: found[0].id,
      data: { hours: HOURS.map((h) => ({ ...h, days: [...h.days] })) },
    })
    result.hours = 'added'
  }

  const details = await payload.findGlobal({ slug: 'site-details' })
  if (!details.socialLinks?.length) {
    const platform = await findListItem(payload, 'social-platforms', INSTAGRAM.platform)
    if (platform) {
      await payload.updateGlobal({
        slug: 'site-details',
        data: { socialLinks: [{ platform, url: INSTAGRAM.url }] },
      })
      result.socialLinks = 'added'
    }
  }

  if (!details.companyName?.trim()) {
    await payload.updateGlobal({ slug: 'site-details', data: { companyName: COMPANY_NAME } })
    result.companyName = 'added'
  }

  if (!details.restaurantName?.trim()) {
    await payload.updateGlobal({ slug: 'site-details', data: { restaurantName: RESTAURANT_NAME } })
    result.restaurantName = 'added'
  }

  return result
}
