/**
 * The traceability check (ADR-0048): REQ-058.
 */
import {
  checkTraceability,
  parseRequirements,
  parseTraceability,
  testTitleIds,
} from '@/traceability/check'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const reqs = (...rows: [string, string][]) =>
  ['| ID | Requirement | Source | Status |', '|---|---|---|---|']
    .concat(rows.map(([id, status]) => `| ${id} | Something. | ADR-0001 | ${status} |`))
    .join('\n')

const trace = (...rows: [string, string, string][]) =>
  ['| REQ | ADR | Issue | PR | Test | State |', '|---|---|---|---|---|---|']
    .concat(rows.map(([id, test, state]) => `| ${id} | 0001 | #1 | #2 | ${test} | ${state} |`))
    .join('\n')

const spec = `describe('REQ-001: a', () => { it('REQ-001: works', () => {}) })
it("REQ-002 and REQ-003: both", () => {})`

const check = (requirements: string, traceability: string, testFiles = { 'a.int.spec.ts': spec }) =>
  checkTraceability({ requirements, traceability, testFiles })

describe('REQ-058: CI checks that requirements, traceability and tests agree', () => {
  it('REQ-058: reads REQ ids from test titles only', () => {
    expect([...testTitleIds(spec)].sort()).toEqual(['REQ-001', 'REQ-002', 'REQ-003'])
    expect(testTitleIds(`// REQ-009 in a comment\nconst x = 'REQ-008'`).size).toBe(0)
  })

  it('REQ-058: passes when everything agrees, including Manual rows and unbuilt requirements', () => {
    expect(
      check(
        reqs(['REQ-001', 'Done'], ['REQ-002', 'Done'], ['REQ-003', 'Accepted']),
        trace(
          ['REQ-001', '`a.int.spec.ts` › REQ-001', 'Done'],
          ['REQ-002', 'Manual: the owner checked it', 'Done'],
          ['REQ-003', '`a.int.spec.ts` › REQ-003', 'Done when merged'],
        ),
      ),
    ).toEqual([])
  })

  it('REQ-058: a requirement without a row, or a row without a requirement, fails', () => {
    expect(
      check(
        reqs(['REQ-001', 'Done'], ['REQ-002', 'Done'], ['REQ-003', 'Done']),
        trace(
          ['REQ-001', '`a.int.spec.ts` › REQ-001', 'Done'],
          ['REQ-003', '`a.int.spec.ts` › REQ-003', 'Done'],
          ['REQ-004', '`a.int.spec.ts` › REQ-001', 'Done'],
        ),
      ),
    ).toEqual([
      'REQ-002 has no row in traceability.md.',
      "traceability.md has a row for REQ-004, which isn't in requirements.md.",
    ])
  })

  it('REQ-058: a missing test file, a missing test, or no test at all fails', () => {
    expect(
      check(
        reqs(['REQ-001', 'Done'], ['REQ-002', 'Done'], ['REQ-003', 'Done']),
        trace(
          ['REQ-001', '`gone.int.spec.ts` › REQ-001', 'Done'],
          ['REQ-002', '`a.int.spec.ts` › REQ-001', 'Done'],
          ['REQ-003', '', 'Done'],
        ),
        {
          'a.int.spec.ts': `it('REQ-001: x', () => {}); it('REQ-002: y', () => {}); it('REQ-003: z', () => {})`,
        },
      ),
    ).toEqual([
      "REQ-001: test file gone.int.spec.ts doesn't exist.",
      'REQ-003 has no test in traceability.md (name one, or start with "Manual:").',
    ])
    expect(
      check(reqs(['REQ-001', 'Done']), trace(['REQ-001', '`a.int.spec.ts` › REQ-001', 'Done']), {
        'a.int.spec.ts': `it('REQ-002: other', () => {})`,
      }),
    ).toEqual([
      'REQ-001: a.int.spec.ts has no test titled REQ-001.',
      "a.int.spec.ts names REQ-002, which isn't in requirements.md.",
    ])
  })

  it('REQ-058: a requirement and its row that disagree about Done fail', () => {
    expect(
      check(
        reqs(['REQ-001', 'Accepted'], ['REQ-002', 'Done']),
        trace(
          ['REQ-001', '`a.int.spec.ts` › REQ-001', 'Done'],
          ['REQ-002', '`a.int.spec.ts` › REQ-002', 'Done when merged'],
        ),
        { 'a.int.spec.ts': `it('REQ-001: x', () => {}); it('REQ-002: y', () => {})` },
      ),
    ).toEqual([
      'REQ-001 is "Accepted" in requirements.md but "Done" in traceability.md.',
      'REQ-002 is "Done" in requirements.md but "Done when merged" in traceability.md.',
    ])
  })

  it('REQ-058: duplicate rows fail', () => {
    expect(
      check(
        reqs(['REQ-001', 'Done']),
        trace(
          ['REQ-001', '`a.int.spec.ts` › REQ-001', 'Done'],
          ['REQ-001', '`a.int.spec.ts` › REQ-001', 'Done'],
        ),
        { 'a.int.spec.ts': `it('REQ-001: x', () => {})` },
      ),
    ).toEqual(['REQ-001 has 2 rows in traceability.md.'])
  })

  it("REQ-058: this repository's own docs and tests agree", () => {
    const root = path.resolve(__dirname, '../..')
    const requirements = readFileSync(path.join(root, 'docs/requirements.md'), 'utf8')
    const traceability = readFileSync(path.join(root, 'docs/traceability.md'), 'utf8')
    // REQ-101: browser checks (tests/e2e) count as tests too, as in check:traceability.
    const testFiles = Object.fromEntries(
      ['tests/int', 'tests/e2e'].flatMap((d) =>
        readdirSync(path.join(root, d))
          .filter((f) => f.endsWith('.spec.ts'))
          .map((f) => [f, readFileSync(path.join(root, d, f), 'utf8')]),
      ),
    )
    expect(parseRequirements(requirements).length).toBeGreaterThan(50)
    expect(parseTraceability(traceability).length).toBe(parseRequirements(requirements).length)
    expect(checkTraceability({ requirements, traceability, testFiles })).toEqual([])
  })
})
