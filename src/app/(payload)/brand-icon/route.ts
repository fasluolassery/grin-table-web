import config from '@payload-config'
import { getPayload } from 'payload'

import { getBrandLogos } from '@/components/admin/brandLogos'

/**
 * Browser tab icon for the admin (ADR-0046 Q88a): sends the browser to the logo uploaded
 * in Site details. `?scheme=dark` picks the logo for dark backgrounds.
 */
export const GET = async (request: Request): Promise<Response> => {
  const payload = await getPayload({ config })
  const logos = await getBrandLogos(payload)
  const dark = new URL(request.url).searchParams.get('scheme') === 'dark'
  const logo = dark ? logos.dark : logos.light
  if (!logo) return new Response(null, { status: 404 })
  return Response.redirect(new URL(logo.url, request.url), 307)
}
