import { DAYS } from '@/lib/days'
import type { SiteDetail } from '@/payload-types'

/**
 * REQ-105 (ADR-0061 S3.2): what search engines read about the restaurant, as schema.org
 * JSON-LD, built only from the CMS. Nothing is sent for a field left empty, and with no
 * restaurant name nothing is sent at all. REQ-111 (ADR-0062 Q256a): one restaurant, one entry.
 */
type Input = {
  details: Pick<
    SiteDetail,
    | 'restaurantName'
    | 'cuisines'
    | 'priceRange'
    | 'socialLinks'
    | 'address'
    | 'mapUrl'
    | 'latitude'
    | 'longitude'
    | 'phones'
    | 'email'
    | 'hours'
    | 'links'
  >
  /** The site's address, as in the canonical link. */
  base: URL
  /** Absolute addresses, or null. */
  logo: string | null
  image: string | null
}

const SCHEMA_DAYS = Object.fromEntries(DAYS.map((d) => [d.value, `https://schema.org/${d.label}`]))

const nameOf = (ref: unknown) =>
  typeof ref === 'object' && ref && 'name' in ref ? String((ref as { name: unknown }).name) : null

/** Drops empty values, so no field is sent blank. */
const clean = <T extends Record<string, unknown>>(o: T) =>
  Object.fromEntries(
    Object.entries(o).filter(
      ([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length),
    ),
  )

export const structuredData = ({ details: d, base, logo, image }: Input) => {
  const name = d.restaurantName?.trim()
  if (!name) return []
  const url = new URL('/', base).href
  const cuisines = (d.cuisines ?? []).map(nameOf).filter((n): n is string => Boolean(n))
  const socials = (d.socialLinks ?? []).map((l) => l.url).filter(Boolean)
  const restaurant = clean({
    '@type': 'Restaurant',
    '@id': `${url}#restaurant`,
    name,
    url,
    logo,
    image,
    telephone: d.phones?.[0],
    email: d.email,
    // REQ-109: the address in parts
    address: d.address?.street
      ? clean({
          '@type': 'PostalAddress',
          streetAddress: d.address.street
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
            .join(', '),
          addressLocality: d.address.town,
          addressRegion: d.address.state,
          postalCode: d.address.pinCode,
        })
      : null,
    geo:
      typeof d.latitude === 'number' && typeof d.longitude === 'number'
        ? { '@type': 'GeoCoordinates', latitude: d.latitude, longitude: d.longitude }
        : null,
    hasMap: d.mapUrl,
    openingHoursSpecification: (d.hours ?? []).map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: (h.days ?? []).map((day) => SCHEMA_DAYS[day]),
      opens: h.opens,
      closes: h.closes,
    })),
    servesCuisine: cuisines,
    priceRange: d.priceRange?.trim(),
    sameAs: [...socials, ...(d.links ?? []).map((k) => k.url).filter(Boolean)],
  })
  return [{ '@type': 'WebSite', '@id': `${url}#website`, name, url }, restaurant]
}

/** Safe inside a <script> tag: no "</script>" can close it early. */
export const jsonLd = (items: object[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': items }).replace(/</g, '\\u003c')
