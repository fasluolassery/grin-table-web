/**
 * REQ-098: run once per database after drafts came in: `pnpm payload run src/seed/publish-legacy.run.ts`.
 * Safe to run again; it skips anything already marked.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { publishLegacyGlobals } from './publishLegacy'

const payload = await getPayload({ config })
const { published } = await publishLegacyGlobals(payload)
payload.logger.info(published.length ? `Published: ${published.join(', ')}` : 'Nothing to publish.')
process.exit(0)
