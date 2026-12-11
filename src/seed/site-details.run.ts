/**
 * One-off: `pnpm seed:site-details`. Run once per database (ADR-0040 Q66).
 * Fills in only what is still empty.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { seedSiteDetails } from './siteDetails'

const payload = await getPayload({ config })
const result = await seedSiteDetails(payload)
payload.logger.info(
  `Restaurant: ${result.restaurant === 'added' ? 'added Perinthalmanna' : 'already filled, nothing added'}. ` +
    `Social links: ${result.socialLinks === 'added' ? 'added Instagram' : 'already filled, nothing added'}. ` +
    `Company name: ${result.companyName === 'added' ? 'added Castle Restaurants' : 'already filled, nothing added'}. ` +
    `Hours: ${result.hours === 'added' ? 'added every day 11:30 to midnight' : 'already filled, nothing added'}.`,
)
process.exit(0)
