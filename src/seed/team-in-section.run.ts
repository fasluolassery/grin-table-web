/**
 * One-off, once per database: `pnpm payload run src/seed/team-in-section.run.ts`
 * (REQ-113, ADR-0062 Q257a). Moves the published team photos into the Home page's
 * Team section, then removes the old records after saving them to a backup file.
 * Run it after this version is deployed.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { moveTeamIntoSection } from './teamInSection'

const payload = await getPayload({ config })
const r = await moveTeamIntoSection(payload)
payload.logger.info(
  [
    r.waiting ?? '',
    r.moved ? `Moved ${r.moved} team photos into the Team section.` : 'Nothing to move.',
    r.leftOut.length ? `Never published, so kept in the backup only: ${r.leftOut.join(', ')}.` : '',
    r.backup ? `Backup of the old records: ${r.backup}` : '',
    r.removed.length ? `Removed: ${r.removed.join(', ')}.` : 'Nothing removed.',
  ]
    .filter(Boolean)
    .join(' '),
)
process.exit(0)
