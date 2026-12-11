/**
 * The motion rules (ADR-0063 Q264a, Q265a, Q275a): REQ-119. Reads every style of the public
 * site and fails on a timing written outside motion.css, a layout property that animates, or a
 * keyframe animation that does more than move or fade.
 */
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const DIR = 'src/app/(frontend)/styles'
const RULES = 'motion.css'
const files = readdirSync(DIR).filter((f) => f.endsWith('.css'))
const css = (f: string) => readFileSync(path.join(DIR, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

/** Every transition and animation declaration, with where it is. */
const declarations = (f: string) =>
  [...css(f).matchAll(/(?<![\w-])((?:transition|animation)(?:-[a-z]+)?)\s*:\s*([^;{}]+);/g)].map(
    (m) => ({
      where: `${f}: ${m[1]}: ${m[2].replace(/\s+/g, ' ').trim()}`,
      name: m[1],
      value: m[2],
    }),
  )

/** Q275a: things move or fade; hover and focus may change colour, shadow or an underline. */
const MAY_ANIMATE = new Set([
  'transform',
  'translate',
  'scale',
  'rotate',
  'opacity',
  'visibility',
  'display', // with allow-discrete, so a popover can fade out before it hides
  'overlay',
  'color',
  'background-color',
  'background',
  'border-color',
  'box-shadow',
  'background-size', // a link's underline drawing in
])

describe('REQ-119: one file of motion rules (Q264a, Q265a, Q275a)', () => {
  it('REQ-119: no speed or curve is written anywhere but motion.css', () => {
    const outside = files
      .filter((f) => f !== RULES)
      .flatMap(declarations)
      .filter(({ name, value }) => {
        if (name === 'transition-property' || name === 'animation-name') return false
        if (name === 'animation-fill-mode' || name === 'animation-play-state') return false
        const literal = value
          .replace(/var\(--motion-[\w-]+\)/g, '')
          .match(
            /(?<![\w-])(?!0m?s\b)\d*\.?\d+m?s\b|cubic-bezier|steps\(|\b(ease|ease-in|ease-out|ease-in-out|linear)\b/,
          )
        return literal !== null
      })
      .map((d) => d.where)
    expect(outside).toEqual([])
  })

  it('REQ-119: nothing animates the layout (position, size or spacing)', () => {
    const animated = files.flatMap((f) =>
      declarations(f).flatMap(({ name, value, where }) => {
        if (name !== 'transition' && name !== 'transition-property') return []
        return value
          .split(',')
          .map((part) => part.trim().split(/\s+/)[0])
          .filter((prop) => prop && prop !== 'none' && prop !== 'all' && !prop.startsWith('var('))
          .filter((prop) => !MAY_ANIMATE.has(prop))
          .map((prop) => `${where} (${prop})`)
      }),
    )
    expect(animated).toEqual([])
  })

  it('REQ-119: keyframe animations only move or fade', () => {
    const changed = files.flatMap((f) =>
      [...css(f).matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)].flatMap(
        (m) =>
          [...new Set([...m[2].matchAll(/([a-z-]+)\s*:/g)].map((p) => p[1]))]
            .filter(
              (p) =>
                !['transform', 'translate', 'scale', 'rotate', 'opacity', 'visibility'].includes(p),
            )
            .map((p) => `${f}: @keyframes ${m[1]} (${p})`),
      ),
    )
    expect(changed).toEqual([])
  })

  it('REQ-119: every --motion- value is set in motion.css, and only there', () => {
    const elsewhere = files
      .filter((f) => f !== RULES)
      .flatMap((f) => [...css(f).matchAll(/(--motion-[\w-]+)\s*:/g)].map((m) => `${f}: ${m[1]}`))
    expect(elsewhere).toEqual([])
    const defined = new Set([...css(RULES).matchAll(/(--motion-[\w-]+)\s*:/g)].map((m) => m[1]))
    const used = files.flatMap((f) =>
      [...css(f).matchAll(/var\((--motion-[\w-]+)\)/g)].map((m) => m[1]),
    )
    expect(used.filter((v) => !defined.has(v))).toEqual([])
  })

  it('REQ-119: with reduce motion, nothing moves or waits', () => {
    const rules = css(RULES)
    const block = rules.slice(rules.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(block).toMatch(/animation:\s*none\s*!important/)
    expect(block).toMatch(/transition-duration:\s*0\.01ms\s*!important/)
  })

  it("REQ-119: the page's script takes the veil's length from motion.css", () => {
    const script = readFileSync('src/site/components/PageMotion.tsx', 'utf8')
    expect(script).toContain("getPropertyValue('--motion-veil-total')")
    expect(script).not.toMatch(/\b(1200|2400|2500)\b/)
  })
})
