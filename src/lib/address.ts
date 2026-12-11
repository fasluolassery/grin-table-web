import type { SiteDetail } from '@/payload-types'

type Address = SiteDetail['address']

/** REQ-109: the street lines, then "Town, State PIN", as the page shows them. */
export const addressLines = (a: Address | null | undefined): string[] => {
  if (!a) return []
  const street = (a.street ?? '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
  const place = [a.town?.trim(), [a.state?.trim(), a.pinCode?.trim()].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ')
  return [...street, ...(place ? [place] : [])]
}
