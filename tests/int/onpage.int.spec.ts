import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const veil = readFileSync('src/app/(frontend)/styles/veil.css', 'utf8')
const block = (selector: string) =>
  veil.match(
    new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([\\s\\S]*?)\\n\\}`),
  )?.[1] ?? ''

describe('REQ-107: on-page (S3.4)', () => {
  it('REQ-107: the veil emblem is visible from the first frame, so browsers can time the page (Q231a)', () => {
    expect(block('@keyframes veil-emblem')).not.toMatch(/opacity/)
    expect(block('.veil-emblem')).not.toMatch(/opacity:\s*0/)
  })
})

describe('REQ-107: no double page load', () => {
  it('REQ-107: the colour-scheme hint headers are sent for the CMS only, not public pages', async () => {
    const { default: config } = await import('../../next.config')
    const rules = (await config.headers?.()) ?? []
    const withHint = rules.filter((r) => r.headers.some((h) => h.key === 'Critical-CH'))
    expect(withHint.length).toBeGreaterThan(0)
    for (const r of withHint) expect(r.source).toBe('/admin/:path*')
  })
})
