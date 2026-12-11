/**
 * One-off, once per database: `pnpm payload run src/seed/photos-videos-in-sections.run.ts`
 * (REQ-114, ADR-0062 Q257a). Moves the gallery photos and event videos the page showed into
 * the Restaurant and Catering & Banquets sections, then removes the old records after saving
 * them to backup files. Run it after this version is deployed.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { movePhotosAndVideosIntoSections } from './photosVideosInSections'

const payload = await getPayload({ config })
const r = await movePhotosAndVideosIntoSections(payload)
const { restaurantPhotos, eventPhotos, videos } = r.moved
payload.logger.info(
  [
    r.waiting ?? '',
    `Moved ${restaurantPhotos} photos into The Restaurant, ${eventPhotos} photos and ${videos} videos into Catering & Banquets.`,
    r.leftOut.length ? `Not on the site, so kept in the backup only: ${r.leftOut.join(', ')}.` : '',
    r.backups.length ? `Backups: ${r.backups.join(', ')}.` : '',
    r.removed.length ? `Removed: ${r.removed.join(', ')}.` : 'Nothing removed.',
  ]
    .filter(Boolean)
    .join(' '),
)
process.exit(0)
