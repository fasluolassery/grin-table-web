import type { Payload } from 'payload'

import type { Media } from '@/payload-types'

export type BrandImage = { url: string; alt: string }
export type BrandLogos = { light: BrandImage | null; dark: BrandImage | null }

const image = (value: unknown): BrandImage | null => {
  if (!value || typeof value !== 'object') return null
  const media = value as Media
  return media.url ? { url: media.url, alt: media.alt } : null
}

/**
 * ADR-0046 Q89b: the admin uses the logos uploaded in Site details (REQ-048).
 * If only one is uploaded, it is used in both light and dark mode.
 */
export const getBrandLogos = async (payload: Payload): Promise<BrandLogos> => {
  const details = await payload.findGlobal({ slug: 'site-details', depth: 1 })
  const light = image(details.logo?.onLight)
  const dark = image(details.logo?.onDark)
  return { light: light ?? dark, dark: dark ?? light }
}
