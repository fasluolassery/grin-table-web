import config from '@payload-config'
import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { requestHost, sitemapFor } from '@/lib/seo'

/** REQ-099: /sitemap.xml. Empty anywhere but the real address. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config })
  const page = await payload.findGlobal({ slug: 'home-page', depth: 0 }) // published only
  const privacy = await payload.findGlobal({ slug: 'privacy-page', depth: 0 })
  const shown = privacy.title && privacy.parts?.length
  return sitemapFor(
    requestHost(await headers()),
    page.updatedAt ?? undefined,
    undefined,
    shown ? { lastModified: privacy.updatedAt ?? undefined } : undefined,
  )
}
