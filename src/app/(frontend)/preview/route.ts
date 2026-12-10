import config from '@payload-config'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { safePath } from '@/lib/preview'

/**
 * REQ-098 (Q215a): turns preview on for a signed-in admin or editor, then opens the page.
 * Anyone else is sent to the sign-in screen, and preview stays off.
 */
export async function GET(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  const path = safePath(new URL(request.url).searchParams.get('path'))
  if (!user) redirect(`/admin/login?redirect=${encodeURIComponent(path)}`)
  ;(await draftMode()).enable()
  redirect(path)
}
