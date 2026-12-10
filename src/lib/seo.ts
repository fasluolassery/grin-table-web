import type { MetadataRoute } from 'next'

/**
 * REQ-099 (ADR-0061 S3.1, Q223a): search engines may index the site only on its real
 * address. That address is set once, at hosting, in the SITE_URL setting (for example
 * https://www.example.com). Everywhere else (localhost, previews, any staging copy, or
 * no SITE_URL at all) says "do not index". There is no switch in the CMS.
 */
export const siteUrl = (value = process.env.SITE_URL): URL | null => {
  try {
    const url = value ? new URL(value) : null
    return url && (url.protocol === 'https:' || url.protocol === 'http:') ? url : null
  } catch {
    return null
  }
}

/** The host this request reached, as the visitor typed it (proxies pass it on). */
export const requestHost = (headers: Pick<Headers, 'get'>) =>
  (headers.get('x-forwarded-host') ?? headers.get('host') ?? '').split(',')[0].trim().toLowerCase()

/** True only when the request reached the real address. */
export const canIndex = (host: string, site = siteUrl()) =>
  Boolean(site && host && host.toLowerCase() === site.host.toLowerCase())

/** The address pages are linked under: the real one, or this request's own. */
export const baseFor = (host: string, site = siteUrl()) =>
  site ?? new URL(`http://${host || 'localhost'}`)

/** REQ-106 (Q220a): the branded card shared links show when no share image is set. */
export const SHARE_CARD_PATH = '/share-card'

type ShareFile = {
  url?: string | null
  mimeType?: string | null
  width?: number | null
  height?: number | null
}

/** REQ-106 (Q220a): what a shared link shows: the share image, or else the branded card. */
export const shareImages = (share: ShareFile | null, headline: string) =>
  share?.url && share.mimeType?.startsWith('image/')
    ? [{ url: share.url, width: share.width ?? undefined, height: share.height ?? undefined }]
    : [{ url: SHARE_CARD_PATH, width: 1200, height: 630, alt: headline }]

/** Never crawled: the CMS, its API, and the preview switch. */
export const PRIVATE_PATHS = ['/admin', '/api', '/preview']

export const robotsFor = (host: string, site = siteUrl()): MetadataRoute.Robots =>
  canIndex(host, site)
    ? {
        rules: { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
        sitemap: new URL('/sitemap.xml', site!).href,
        host: site!.origin,
      }
    : { rules: { userAgent: '*', disallow: '/' } }

/** The site is one page; its date is when the home page was last published. */
/** REQ-102 (ADR-0061 S6, Q245a): the privacy page's address. */
export const PRIVACY_PATH = '/privacy'

export const sitemapFor = (
  host: string,
  lastModified: string | undefined,
  site = siteUrl(),
  // REQ-102: the privacy page, once published.
  privacy?: { lastModified?: string },
): MetadataRoute.Sitemap =>
  canIndex(host, site)
    ? [
        { url: new URL('/', site!).href, lastModified, changeFrequency: 'weekly', priority: 1 },
        ...(privacy
          ? [
              {
                url: new URL(PRIVACY_PATH, site!).href,
                lastModified: privacy.lastModified,
                changeFrequency: 'yearly' as const,
                priority: 0.3,
              },
            ]
          : []),
      ]
    : []
