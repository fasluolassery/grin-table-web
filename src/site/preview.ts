import config from '@payload-config'
import { draftMode, headers } from 'next/headers'
import { getPayload } from 'payload'
import { cache } from 'react'

/**
 * REQ-098: whether this request shows drafts. Both must hold: preview was turned on
 * (Next's draft mode), and a signed-in admin or editor is asking. A preview cookie on
 * its own, without a sign-in, shows only what is published.
 */
export const isPreview = cache(async () => {
  if (!(await draftMode()).isEnabled) return false
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  return Boolean(user)
})
