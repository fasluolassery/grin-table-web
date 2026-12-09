/**
 * One-off: `pnpm seed:header`. Run once per database (ADR-0044).
 * Fills in only what is still empty.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { seedHeader } from './header'

const payload = await getPayload({ config })
const result = await seedHeader(payload)
const say = (r: 'added' | 'skipped') => (r === 'added' ? 'added' : 'already filled, nothing added')
payload.logger.info(
  `Header links: ${say(result.links)}. Highlighted button: ${say(result.button)}.`,
)
process.exit(0)
