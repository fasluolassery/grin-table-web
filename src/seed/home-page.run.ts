/**
 * One-off: `pnpm seed:home-page`. Run once per database (ADR-0050).
 * Fills in only the sections that are still empty.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { seedHomePage } from './homePage'

const payload = await getPayload({ config })
const { added } = await seedHomePage(payload)
payload.logger.info(
  added.length
    ? `Home page: filled ${added.join(', ')} with v14's words.`
    : 'Home page: already filled, nothing added.',
)
process.exit(0)
