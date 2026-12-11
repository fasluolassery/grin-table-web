import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getSite, media } from '@/site/data'
import type { Media } from '@/payload-types'

import { Sampler } from './Sampler'
import { samplerOn } from './switch'
import './sampler.css'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Motion sampler', robots: { index: false } }

/**
 * ADR-0063 step 4 (#188): every candidate animation, numbered, on the site's real parts, for
 * the owner to pick from. Local only: it answers 404 unless the server runs with the switch.
 */
export default async function MotionSampler() {
  if (!samplerOn()) notFound()
  const { page } = await getSite()
  const photos: Media[] = []
  for (const block of page.sections ?? []) {
    if (block.blockType === 'dishes')
      for (const d of block.dishes ?? []) {
        const m = media(d.photo)
        if (m) photos.push(m)
      }
  }
  return (
    <Sampler
      photos={photos.slice(0, 4).map((p) => ({ src: p.sizes?.w560?.url ?? p.url!, alt: p.alt }))}
    />
  )
}
