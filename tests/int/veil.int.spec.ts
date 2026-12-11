/**
 * The quicker opening veil (ADR-0063, sampler 30): REQ-120.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const rules = readFileSync('src/app/(frontend)/styles/motion.css', 'utf8')
const ms = (name: string) => {
  const m = rules.match(new RegExp(`--motion-${name}:\\s*(\\d+)ms`))
  if (!m) throw new Error(`--motion-${name} is not set in motion.css`)
  return Number(m[1])
}

describe('REQ-120: a quicker opening veil (sampler 30)', () => {
  it('REQ-120: it waits 0.3 s and lifts in 0.5 s', () => {
    expect(ms('veil-wait')).toBe(300)
    expect(ms('veil-lift')).toBe(500)
    expect(ms('veil-total')).toBe(ms('veil-wait') + ms('veil-lift'))
  })

  it('REQ-120: the emblem and rule finish drawing before the veil is gone', () => {
    expect(ms('veil-emblem-delay') + ms('veil-emblem')).toBeLessThanOrEqual(ms('veil-total'))
    expect(ms('veil-rule-delay') + ms('veil-rule')).toBeLessThanOrEqual(ms('veil-total'))
  })

  it('REQ-120: the header and hero text come in as it lifts, not long after', () => {
    for (const delay of [
      'veil-header-delay',
      'veil-title-delay',
      'veil-lead-delay',
      'veil-actions-delay',
    ]) {
      expect(ms(delay), delay).toBeLessThanOrEqual(ms('veil-total'))
    }
    expect(ms('hero-settle-delay')).toBeLessThan(ms('veil-total'))
  })
})
