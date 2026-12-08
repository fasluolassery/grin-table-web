/**
 * One-off: `pnpm seed:blog-categories`. Run once per database (ADR-0041 Q69).
 * Does nothing if any blog category already exists.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { seedBlogCategories } from './blogCategories'

const payload = await getPayload({ config })
const result = await seedBlogCategories(payload)
payload.logger.info(
  result === 'added'
    ? 'Added the starting blog categories.'
    : 'Blog categories already exist; nothing added.',
)
process.exit(0)
