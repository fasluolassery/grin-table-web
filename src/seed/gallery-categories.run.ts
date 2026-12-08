/**
 * One-off: `pnpm seed:gallery-categories`. Run once per database (ADR-0036 Q48.2).
 * Does nothing if any gallery category already exists.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { seedGalleryCategories } from './galleryCategories'

const payload = await getPayload({ config })
const result = await seedGalleryCategories(payload)
payload.logger.info(
  result === 'added'
    ? 'Added the starting gallery categories.'
    : 'Gallery categories already exist; nothing added.',
)
process.exit(0)
