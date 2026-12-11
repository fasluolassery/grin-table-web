import type { Payload } from 'payload'

/** REQ-074: how many enquiries are still New. */
export const countNewEnquiries = async (payload: Payload) =>
  (
    await payload.count({
      collection: 'enquiries',
      where: { status: { equals: 'new' } },
      overrideAccess: true,
    })
  ).totalDocs

/** REQ-074: the enquiries list, filtered to New. */
export const newEnquiriesLink = (adminRoute: string) =>
  `${adminRoute}/collections/enquiries?where[status][equals]=new`

/** Q260a, Q261a: the whole list, from the same card (the menu's top link has no card). */
export const allEnquiriesLink = (adminRoute: string) => `${adminRoute}/collections/enquiries`

export const newEnquiriesText = (count: number) =>
  count === 0 ? 'No new enquiries' : `${count} new ${count === 1 ? 'enquiry' : 'enquiries'}`
