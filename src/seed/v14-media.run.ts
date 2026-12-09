/**
 * One-off: `pnpm seed:v14-media [path to Jafer's repo]` (ADR-0055).
 * Run after seed:lists, seed:gallery-categories and seed:home-page.
 * Fills in only what is still empty.
 */
import { existsSync } from 'node:fs'
import path from 'node:path'

import config from '@payload-config'
import { getPayload } from 'payload'

import { importV14Media, type PartResult } from './importV14Media'

const dir = path.resolve(process.argv[2] ?? '../jafer-grintable')
if (!existsSync(path.join(dir, 'index.html'))) {
  console.error(`No copy of Jafer's v14 site at ${dir}. Pass its folder as the first argument.`)
  process.exit(1)
}

const payload = await getPayload({ config })
const result = await importV14Media(payload, dir)
const say: Record<PartResult, string> = {
  added: 'added',
  skipped: 'already filled, nothing added',
  'no categories': 'skipped: add the "The Restaurant" and "Events" gallery categories first',
  'no home page text': 'skipped: run seed:home-page first',
}
for (const [part, r] of Object.entries(result)) payload.logger.info(`${part}: ${say[r]}.`)
process.exit(0)
