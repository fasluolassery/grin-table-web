/**
 * One-off: `pnpm payload run src/seed/privacy-page.run.ts`. Run once per database (REQ-102).
 * Saves the starting draft into an empty privacy page; it stays unpublished until someone
 * publishes it in the CMS.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { seedPrivacyPage } from './privacyPage'

const payload = await getPayload({ config })
const result = await seedPrivacyPage(payload)
payload.logger.info(
  `Privacy page: ${result === 'added' ? 'draft added (not published)' : 'already filled, nothing added'}.`,
)
process.exit(0)
