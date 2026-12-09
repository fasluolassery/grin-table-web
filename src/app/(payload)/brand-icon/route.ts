import config from '@payload-config'
import { getPayload } from 'payload'

import { getBrandLogos } from '@/components/admin/brandLogos'

/**
 * Browser tab icon for the admin (ADR-0046 Q88a): sends the logo uploaded in Site details.
 * `?scheme=dark` picks the logo for dark backgrounds. The image is sent directly (browsers
 * handle redirects for tab icons unreliably) and not cached, so a new upload shows at once.
 */
export const GET = async (request: Request): Promise<Response> => {
  const payload = await getPayload({ config })
  const logos = await getBrandLogos(payload)
  const dark = new URL(request.url).searchParams.get('scheme') === 'dark'
  const logo = dark ? logos.dark : logos.light
  if (!logo) return new Response(null, { status: 404 })
  const file = await fetch(new URL(logo.url, request.url))
  if (!file.ok) return new Response(null, { status: 404 })
  return new Response(file.body, {
    status: 200,
    headers: {
      'Content-Type': file.headers.get('content-type') ?? 'image/png',
      'Cache-Control': 'no-cache',
    },
  })
}
