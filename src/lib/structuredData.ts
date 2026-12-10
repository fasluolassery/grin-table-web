import { DAYS } from '@/collections/Locations'
import type { Location, SiteDetail } from '@/payload-types'

/**
 * REQ-105 (ADR-0061 S3.2, Q225a): what search engines read about the restaurant, as
 * schema.org JSON-LD, built only from the CMS. Nothing is sent for a field left empty,
 * and with no restaurant name nothing is sent at all.
 */
type Input = {
  details: Pick<SiteDetail, 'restaurantName' | 'cuisines' | 'priceRange' | 'socialLinks'>
  locations: Pick<
    Location,
    | 'id'
    | 'name'
    | 'status'
    | 'address'
    | 'mapUrl'
    | 'latitude'
    | 'longitude'
    | 'phones'
    | 'email'
    | 'hours'
    | 'links'
  >[]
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

export const structuredData = ({ details, locations, base, logo, image }: Input) => {
  const name = details.restaurantName?.trim()
  if (!name) return []
  const url = new URL('/', base).href
  const open = locations.filter((l) => l.status === 'open')
  const cuisines = (details.cuisines ?? []).map(nameOf).filter((n): n is string => Boolean(n))
  const socials = (details.socialLinks ?? []).map((l) => l.url).filter(Boolean)
  const restaurants = open.map((l) =>
    clean({
      '@type': 'Restaurant',
      '@id': `${url}#location-${l.id}`,
      name: open.length > 1 ? `${name}, ${l.name}` : name,
      url,
      logo,
      image,
      telephone: l.phones?.[0],
      email: l.email,
      // REQ-109: the address in parts
      address: l.address?.street
        ? clean({
            '@type': 'PostalAddress',
            streetAddress: l.address.street
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean)
              .join(', '),
            addressLocality: l.address.town,
            addressRegion: l.address.state,
            postalCode: l.address.pinCode,
          })
        : null,
      geo:
        typeof l.latitude === 'number' && typeof l.longitude === 'number'
          ? { '@type': 'GeoCoordinates', latitude: l.latitude, longitude: l.longitude }
          : null,
      hasMap: l.mapUrl,
      openingHoursSpecification: (l.hours ?? []).map((h) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: (h.days ?? []).map((d) => SCHEMA_DAYS[d]),
        opens: h.opens,
        closes: h.closes,
      })),
      servesCuisine: cuisines,
      priceRange: details.priceRange?.trim(),
      sameAs: [...socials, ...(l.links ?? []).map((k) => k.url).filter(Boolean)],
    }),
  )
  return [{ '@type': 'WebSite', '@id': `${url}#website`, name, url }, ...restaurants]
}

/** Safe inside a <script> tag: no "</script>" can close it early. */
export const jsonLd = (items: object[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': items }).replace(/</g, '\\u003c')
