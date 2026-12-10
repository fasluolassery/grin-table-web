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
export const sitemapFor = (
  host: string,
  lastModified: string | undefined,
  site = siteUrl(),
): MetadataRoute.Sitemap =>
  canIndex(host, site)
    ? [{ url: new URL('/', site!).href, lastModified, changeFrequency: 'weekly', priority: 1 }]
    : []
