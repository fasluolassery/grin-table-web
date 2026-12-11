/**
 * The speed limits CI holds every pull request to (ADR-0063 Q266a): REQ-116.
 * Lighthouse itself runs in CI; this checks the limits it is given can't quietly loosen.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

type Assertion = [string, Record<string, number | string>]
type Config = {
  ci: { collect: { numberOfRuns: number }; assert: { assertions: Record<string, Assertion> } }
}
const config = (device: 'mobile' | 'desktop') =>
  JSON.parse(readFileSync(`lighthouserc.${device}.json`, 'utf8')) as Config

describe('REQ-116: hard speed limits on a phone (Q266a)', () => {
  const phone = config('mobile')
  const limit = (audit: string) => phone.ci.assert.assertions[audit]

  it('REQ-116: fails the pull request beyond Google\'s "good" marks', () => {
    expect(limit('categories:performance')).toEqual([
      'error',
      expect.objectContaining({ minScore: 0.9 }),
    ])
    expect(limit('largest-contentful-paint')).toEqual([
      'error',
      expect.objectContaining({ maxNumericValue: 2500 }),
    ])
    expect(limit('cumulative-layout-shift')).toEqual([
      'error',
      expect.objectContaining({ maxNumericValue: 0.1 }),
    ])
    expect(limit('total-blocking-time')).toEqual([
      'error',
      expect.objectContaining({ maxNumericValue: 200 }),
    ])
  })

  it('REQ-116: the middle of 5 runs decides, on phone and laptop (Q269a)', () => {
    for (const device of ['mobile', 'desktop'] as const) {
      const c = config(device)
      expect(c.ci.collect.numberOfRuns).toBe(5)
      for (const [, options] of Object.values(c.ci.assert.assertions)) {
        expect(options.aggregationMethod).toBe('median-run')
      }
    }
  })
})
