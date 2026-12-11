/**
 * The opening builds and holds (ADR-0063 Q287, sampler 33): REQ-127. It replaced the quicker
 * veil of REQ-120.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const rules = readFileSync('src/app/(frontend)/styles/motion.css', 'utf8')
const value = (name: string, unit: string) => {
  const m = rules.match(new RegExp(`--motion-${name}:\\s*(\\d*\\.?\\d+)${unit}`))
  if (!m) throw new Error(`--motion-${name} is not set in motion.css`)
  return Number(m[1])
}
const ms = (name: string) => value(name, 'ms')

describe('REQ-127: the opening builds and holds (Q287, sampler 33)', () => {
  it('REQ-127: it holds for 1 s, then lifts in 0.7 s', () => {
    expect(ms('veil-wait')).toBe(1000)
    expect(ms('veil-lift')).toBe(700)
    expect(ms('veil-total')).toBe(ms('veil-wait') + ms('veil-lift'))
  })

  it('REQ-127: the emblem and line have finished building before the veil starts to lift', () => {
    expect(ms('veil-emblem-delay') + ms('veil-emblem')).toBeLessThanOrEqual(ms('veil-wait'))
    expect(ms('veil-rule-delay') + ms('veil-rule')).toBeLessThanOrEqual(ms('veil-wait'))
  })

  it('REQ-127: the hero settles back from 112 % as the veil lifts', () => {
    expect(value('hero-settle-from', '')).toBe(1.12)
    expect(ms('hero-settle-delay')).toBe(ms('veil-wait'))
  })

  it('REQ-127: the hero words and the header follow while it lifts, not after', () => {
    const words = ['veil-title-delay', 'veil-lead-delay', 'veil-actions-delay']
    for (const delay of [...words, 'veil-header-delay']) {
      expect(ms(delay), delay).toBeGreaterThan(ms('veil-wait'))
      expect(ms(delay), delay).toBeLessThanOrEqual(ms('veil-total'))
    }
    // one after another: heading, intro, buttons
    expect(ms('veil-title-delay')).toBeLessThan(ms('veil-lead-delay'))
    expect(ms('veil-lead-delay')).toBeLessThan(ms('veil-actions-delay'))
  })

  it('REQ-127: the whole opening leaves time in the 3 s first-screen limit (REQ-118)', () => {
    expect(ms('veil-total')).toBeLessThanOrEqual(2000)
  })
})
