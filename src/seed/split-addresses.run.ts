/**
 * REQ-109: run once per database after the address split:
 * `pnpm payload run src/seed/split-addresses.run.ts`. Safe to run again.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { splitStoredAddresses } from './splitAddresses'

const payload = await getPayload({ config })
const { split, toFinish } = await splitStoredAddresses(payload)
payload.logger.info(`Split: ${split.join(', ') || 'none'}.`)
if (toFinish.length)
  payload.logger.warn(
    `Could not read the town, state or PIN code of: ${toFinish.join(', ')}. Finish them in the CMS.`,
  )
process.exit(0)
