import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getSite } from '@/site/data'

/** REQ-100 (Q237a): the tab title for an address with no page. */
export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getSite()
  // No canonical: a missing page isn't another address of the home page.
  return { title: page.shared?.notFoundTitle, alternates: { canonical: null } }
}

/** REQ-100 (Q237a): any other address has no page; it answers 404 inside the site's frame. */
export default function Missing() {
  notFound()
}
