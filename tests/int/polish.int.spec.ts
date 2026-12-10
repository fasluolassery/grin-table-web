import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { earlyScript } from '@/site/earlyScript'
import { focusOf } from '@/site/images'
import { BAR_COLOUR } from '@/site/theme'

const tokens = readFileSync('src/app/(frontend)/styles/tokens.css', 'utf8')
const token = (name: string) =>
  tokens.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1]?.toLowerCase()

describe('REQ-096: the details that make the page feel like one app', () => {
  it("REQ-096: the phone browser's bar uses the page's cream and the menu's green (Q200)", () => {
    expect(BAR_COLOUR.page).toBe(token('gt-ivory-50'))
    expect(BAR_COLOUR.menu).toBe(token('gt-jungle-600'))
    expect(BAR_COLOUR.hero).toBe(token('gt-jungle-800')) // REQ-104: a green hero
  })

  it('REQ-096: photos are marked once they load or fail, so none stays hidden (Q203)', () => {
    const script = earlyScript(false)
    expect(script).toContain("['load','error']")
    expect(script).toContain("classList.add('is-in')")
  })
})

describe('REQ-096: the hero is cropped around the focal point (Q207a)', () => {
  it('REQ-096: a photo is cropped around its focal point, or its centre when none is set', () => {
    expect(focusOf({ focalX: 62, focalY: 22 })).toBe('62% 22%')
    expect(focusOf({ focalX: null, focalY: undefined })).toBe('50% 50%')
  })

  it('REQ-096: the hero photo uses the same focal point as the card photos', () => {
    const hero = readFileSync('src/site/sections/Hero.tsx', 'utf8')
    expect(hero).toMatch(/objectPosition: focusOf\(file\)/)
  })
})

describe('REQ-096: the hero fade leaves the photo clear (Q195a, Q208c)', () => {
  const css = readFileSync('src/app/(frontend)/styles/hero.css', 'utf8')
  const stops = [...css.matchAll(/rgb\(0 0 0 \/ ([\d.]+)\) ([\d.]+)%/g)].map(([, a, at]) => ({
    alpha: Number(a),
    at: Number(at),
  }))

  it('REQ-096: the photo is fully shown down to two-thirds, then fades out by the bottom', () => {
    expect(stops.find((s) => s.alpha < 1)?.at).toBeGreaterThanOrEqual(66)
    expect(stops.at(-1)).toEqual({ alpha: 0, at: 100 })
  })

  it('REQ-096: the fade is eased, in many small steps, not one straight line', () => {
    expect(stops.length).toBeGreaterThanOrEqual(10)
  })
})
