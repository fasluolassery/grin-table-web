import config from '@payload-config'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { getPayload } from 'payload'

import type { Media } from '@/payload-types'

/** REQ-106 (Q220a): the hero's dark green, with the logo and headline in the brand's peach. */
const CARD = { width: 1200, height: 630, green: '#00302f', peach: '#ffd18b' }

const asMedia = (value: unknown) =>
  typeof value === 'object' && value !== null ? (value as Media) : null

/**
 * REQ-106 (Q220a): the 1200×630 card a shared link shows when no share image is set,
 * made from the published logo (on dark) and hero headline. Nothing in it is typed in code.
 */
export async function GET(request: Request) {
  const payload = await getPayload({ config })
  const [details, page] = await Promise.all([
    payload.findGlobal({ slug: 'site-details', depth: 1 }),
    payload.findGlobal({ slug: 'home-page', depth: 0 }),
  ])
  const logo = asMedia(details.logo?.onDark)
  let logoSrc: string | null = null
  if (logo?.url) {
    // A logo that cannot be read leaves the card without it, never without a card.
    const res = await fetch(new URL(logo.url, request.url)).catch(() => null)
    if (res?.ok)
      logoSrc = `data:${logo.mimeType};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`
  }
  const logoHeight = 380
  const logoWidth =
    logo?.width && logo.height ? Math.round((logo.width / logo.height) * logoHeight) : logoHeight
  const font = await readFile(join(process.cwd(), 'src/site/og/Marcellus-Regular.ttf'))
  const headline = page.hero?.headline?.trim() ?? ''

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 80,
        padding: '0 96px',
        background: CARD.green,
        color: CARD.peach,
        fontFamily: 'Marcellus',
      }}
    >
      {logoSrc && <img src={logoSrc} width={logoWidth} height={logoHeight} alt="" />}
      {headline && (
        <div style={{ display: 'flex', flex: 1, fontSize: 76, lineHeight: 1.12 }}>{headline}</div>
      )}
    </div>,
    {
      width: CARD.width,
      height: CARD.height,
      fonts: [{ name: 'Marcellus', data: font, weight: 400, style: 'normal' }],
      headers: { 'Cache-Control': 'public, max-age=300' },
    },
  )
}
