/**
 * One-off: `pnpm media:sizes` (ADR-0057). Makes the smaller copies for photos
 * uploaded before they existed. Safe to run again.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { addImageSizes } from './addImageSizes'

const payload = await getPayload({ config })
const { added, checked } = await addImageSizes(payload)
payload.logger.info(`Smaller copies: made for ${added} of ${checked} photos.`)
process.exit(0)
