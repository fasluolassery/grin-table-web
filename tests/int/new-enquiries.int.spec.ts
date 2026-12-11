/**
 * Admin home page: the count of New enquiries (ADR-0056): REQ-074.
 */
import { NewEnquiries } from '@/components/admin/NewEnquiries'
import { countNewEnquiries, newEnquiriesText } from '@/components/admin/newEnquiries'
import config from '@/payload.config'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { V14_HOME_PAGE } from '@/seed/homePage'

import { emptyHomePage } from './home-page.helper'
import { type ListIds, resetLists } from './lists.helper'

let payload: Payload
let lists: ListIds

const enquiry = (status: 'new' | 'called' | 'done') =>
  payload.create({
    collection: 'enquiries',
    data: {
      status,
      type: 'banquet',
      name: 'Ravi',
      mobile: '9876543210',
      eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      guests: lists['guest-ranges']['20 to 50'],
      banquetOccasion: lists['banquet-occasions'].Birthday,
    } as RequiredDataFromCollectionSlug<'enquiries'>,
  })

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  await payload.db.deleteMany({ collection: 'enquiries', where: {} })
  lists = await resetLists(payload)
  // Enquiries are taken only while the page has an enquiry form (REQ-093), so set one up
  // here rather than rely on what an earlier test file left.
  await emptyHomePage(payload)
  await payload.updateGlobal({
    slug: 'home-page',
    data: { ...structuredClone(V14_HOME_PAGE), _status: 'published' } as never,
  })
})

describe('REQ-074: the admin home page shows how many enquiries are New', () => {
  it('REQ-074: the card sits at the top of the admin home page', () => {
    expect(payload.config.admin.components.beforeDashboard).toContain(
      '@/components/admin/NewEnquiries#NewEnquiries',
    )
  })

  it('REQ-074: counts only New enquiries', async () => {
    await enquiry('new')
    await enquiry('new')
    await enquiry('called')
    await enquiry('done')
    expect(await countNewEnquiries(payload)).toBe(2)
  })

  it('REQ-074: says it in words', () => {
    expect(newEnquiriesText(0)).toBe('No new enquiries')
    expect(newEnquiriesText(1)).toBe('1 new enquiry')
    expect(newEnquiriesText(3)).toBe('3 new enquiries')
  })

  it('REQ-074: links to the enquiries list filtered to New, highlighted when some wait', async () => {
    await enquiry('new')
    const html = renderToStaticMarkup(await NewEnquiries({ payload }))
    expect(html).toContain('href="/admin/collections/enquiries?where[status][equals]=new"')
    // Q260a, Q261a: and the whole list, as the home page has no Enquiries card
    expect(html).toContain('href="/admin/collections/enquiries">All enquiries</a>')
    expect(html).toContain('1 new enquiry')
    expect(html).toContain('new-enquiries--waiting')
    await payload.db.deleteMany({ collection: 'enquiries', where: {} })
    const none = renderToStaticMarkup(await NewEnquiries({ payload }))
    expect(none).toContain('No new enquiries')
    expect(none).not.toContain('new-enquiries--waiting')
  })
})
