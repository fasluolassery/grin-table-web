import type { Location } from '@/payload-types'

type Address = Location['address']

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

/**
 * REQ-109: splits a one-box address ("…\nPerinthalmanna, Kerala 679322") into parts.
 * Used once on content saved before the split. What it cannot read stays in the
 * street box, for an editor to finish.
 */
export const splitAddress = (text: string) => {
  const lines = text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
  const last = lines.at(-1) ?? ''
  const full = last.match(/^(.+),\s*([^,]+?)\s+([1-9][0-9]{5})$/) // Town, State PIN
  if (full)
    return {
      street: lines.slice(0, -1).join('\n'),
      town: full[1],
      state: full[2],
      pinCode: full[3],
      complete: true,
    }
  const statePin = last.match(/^([^,]+?)\s+([1-9][0-9]{5})$/) // State PIN, town on the line above
  if (statePin && lines.length >= 2) {
    const town = lines.at(-2)!.split(',')[0].trim()
    return {
      street: lines.slice(0, -2).join('\n'),
      town,
      state: statePin[1],
      pinCode: statePin[2],
      complete: true,
    }
  }
  return { street: lines.join('\n'), town: '', state: '', pinCode: '', complete: false }
}
