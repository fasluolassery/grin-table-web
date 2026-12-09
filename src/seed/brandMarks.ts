import path from 'node:path'

import type { Payload } from 'payload'

/** Jafer's logo files (v15 `assets/`), with descriptions. */
export const BRAND_MARKS = {
  // Q148a: the full logos too
  onLight: { file: 'assets/grintable-logo-on-light.svg', alt: 'GrinTable by Castle Restaurants' },
  onDark: { file: 'assets/grintable-logo-on-dark.svg', alt: 'GrinTable by Castle Restaurants' },
  emblem: { file: 'assets/grintable-emblem.svg', alt: 'GrinTable emblem' },
  compactOnDark: {
    file: 'assets/grintable-lockup-notag-on-dark.svg',
    alt: 'GrinTable logo, compact, for dark backgrounds',
  },
  compactOnLight: {
    file: 'assets/grintable-lockup-notag-on-light.svg',
    alt: 'GrinTable logo, compact, for light backgrounds',
  },
} as const

export type BrandMark = keyof typeof BRAND_MARKS

/**
 * REQ-082: uploads Jafer's logos, emblem and compact logos from a copy of his repo (`dir`) into
 * Site details, each only while its slot is empty. Returns the slots it filled.
 */
export const importBrandMarks = async (payload: Payload, dir: string): Promise<BrandMark[]> => {
  const details = await payload.findGlobal({ slug: 'site-details', depth: 0 })
  const logo = { ...details.logo }
  const added: BrandMark[] = []
  for (const [slot, { file, alt }] of Object.entries(BRAND_MARKS) as [
    BrandMark,
    (typeof BRAND_MARKS)[BrandMark],
  ][]) {
    if (logo[slot]) continue
    const media = await payload.create({
      collection: 'media',
      data: { alt },
      filePath: path.join(dir, file),
    })
    logo[slot] = media.id
    added.push(slot)
  }
  if (added.length) await payload.updateGlobal({ slug: 'site-details', data: { logo } })
  return added
}
