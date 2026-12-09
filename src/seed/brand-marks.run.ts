/**
 * One-off: `pnpm seed:brand-marks [path to Jafer's repo]` (ADR-0060).
 * Uploads the logos, emblem and compact logos into Site details, only where empty.
 */
import { existsSync } from 'node:fs'
import path from 'node:path'

import config from '@payload-config'
import { getPayload } from 'payload'

import { importBrandMarks } from './brandMarks'

const dir = path.resolve(process.argv[2] ?? '../jafer-grintable')
if (!existsSync(path.join(dir, 'assets'))) {
  console.error(`No copy of Jafer's site at ${dir}. Pass its folder as the first argument.`)
  process.exit(1)
}

const payload = await getPayload({ config })
const added = await importBrandMarks(payload, dir)
payload.logger.info(added.length ? `Added: ${added.join(', ')}.` : 'Already filled, nothing added.')
process.exit(0)
