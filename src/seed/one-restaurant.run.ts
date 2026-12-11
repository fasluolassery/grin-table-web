/**
 * One-off, once per database: `pnpm payload run src/seed/one-restaurant.run.ts`
 * (REQ-111, ADR-0062 Q256a). Moves the main location into Site details, then removes the old
 * Locations records after saving them to a backup file. Run it after this version is deployed.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { moveToOneRestaurant } from './oneRestaurant'

const payload = await getPayload({ config })
const r = await moveToOneRestaurant(payload)
payload.logger.info(
  [
    r.moved ? `Moved ${r.moved} into Site details.` : 'Nothing to move.',
    r.backup ? `Backup of the old records: ${r.backup}` : '',
    r.removed.length ? `Removed: ${r.removed.join(', ')}.` : 'Nothing removed.',
  ]
    .filter(Boolean)
    .join(' '),
)
process.exit(0)
