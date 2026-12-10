/**
 * `pnpm check:traceability` (ADR-0048). Runs in CI; exits 1 if anything disagrees.
 */
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { checkTraceability } from '../src/traceability/check'

const root = path.resolve(import.meta.dirname, '..')
const read = (p: string) => readFileSync(path.join(root, p), 'utf8')
// REQ-101: browser checks (tests/e2e) count as tests too.
const testDirs = ['tests/int', 'tests/e2e']
const testFiles = Object.fromEntries(
  testDirs.flatMap((dir) =>
    readdirSync(path.join(root, dir))
      .filter((f) => f.endsWith('.spec.ts'))
      .map((f) => [f, read(path.join(dir, f))]),
  ),
)

const problems = checkTraceability({
  requirements: read('docs/requirements.md'),
  traceability: read('docs/traceability.md'),
  testFiles,
})

if (problems.length) {
  for (const p of problems) console.error(`::error::${p}`)
  console.error(`\n${problems.length} traceability problem(s). See docs/process.md.`)
  process.exit(1)
}
console.log('Traceability: requirements, table and tests agree.')
