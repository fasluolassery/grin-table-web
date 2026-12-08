/**
 * One-off: `pnpm seed:lists`. Run once per database (ADR-0042).
 * Fills each dropdown list only if it is empty.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { seedLists } from './lists'

const payload = await getPayload({ config })
const result = await seedLists(payload)
for (const [list, outcome] of Object.entries(result)) {
  payload.logger.info(
    `${list}: ${outcome === 'added' ? 'filled' : 'already has items, nothing added'}`,
  )
}
process.exit(0)
