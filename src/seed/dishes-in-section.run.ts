/**
 * One-off, once per database: `pnpm payload run src/seed/dishes-in-section.run.ts`
 * (REQ-112, ADR-0062 Q257a). Moves the published signature dishes into the Home page's
 * Signature dishes section, then removes the old records after saving them to a backup file.
 * Run it after this version is deployed.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { moveDishesIntoSection } from './dishesInSection'

const payload = await getPayload({ config })
const r = await moveDishesIntoSection(payload)
payload.logger.info(
  [
    r.waiting ?? '',
    r.moved ? `Moved ${r.moved} dishes into the Signature dishes section.` : 'Nothing to move.',
    r.leftOut.length ? `Never published, so kept in the backup only: ${r.leftOut.join(', ')}.` : '',
    r.backup ? `Backup of the old records: ${r.backup}` : '',
    r.removed.length ? `Removed: ${r.removed.join(', ')}.` : 'Nothing removed.',
  ]
    .filter(Boolean)
    .join(' '),
)
process.exit(0)
