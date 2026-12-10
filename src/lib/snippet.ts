/**
 * REQ-106 (ADR-0061 S3.3, Q219a): how a search result's title and description measure up.
 * Logic values only: Google shows about 60 characters of a title and about 160 of a
 * description before cutting them off.
 */
export type Meter = { tone: 'good' | 'warn' | 'bad'; note: string }

export const TITLE_FITS = { min: 30, max: 60 }
export const DESCRIPTION_FITS = { min: 70, max: 160 }

const measure = (text: string | null | undefined, fits: { min: number; max: number }): Meter => {
  const n = (text ?? '').trim().length
  if (n === 0) return { tone: 'bad', note: 'Missing' }
  if (n < fits.min)
    return { tone: 'warn', note: `${n} characters: short, aim for ${fits.min} to ${fits.max}` }
  if (n <= fits.max) return { tone: 'good', note: `${n} characters: good` }
  return { tone: 'warn', note: `${n} characters: Google may cut it after about ${fits.max}` }
}

export const titleMeter = (text: string | null | undefined) => measure(text, TITLE_FITS)
export const descriptionMeter = (text: string | null | undefined) => measure(text, DESCRIPTION_FITS)

/** What Google shows: the text, cut at the limit with an ellipsis. */
export const cut = (text: string | null | undefined, max: number) => {
  const t = (text ?? '').trim()
  return t.length <= max ? t : `${t.slice(0, max).trimEnd()}…`
}
