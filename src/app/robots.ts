import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'

import { requestHost, robotsFor } from '@/lib/seo'

/** REQ-099: /robots.txt, written per request so a staging copy never invites crawlers. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  return robotsFor(requestHost(await headers()))
}
