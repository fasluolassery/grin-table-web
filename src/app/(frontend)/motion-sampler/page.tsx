import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getSite, media } from '@/site/data'
import { isVideo } from '@/site/images'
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
  const { page, details } = await getSite()
  const photos: Media[] = []
  for (const block of page.sections ?? []) {
    if (block.blockType === 'dishes')
      for (const d of block.dishes ?? []) {
        const m = media(d.photo)
        if (m) photos.push(m)
      }
  }
  // Q287: the opening candidates play full screen on the real emblem, hero photo and words.
  const emblem = media(details.logo?.emblem)
  const main = media(page.hero?.media)
  const still = isVideo(main) ? media(page.hero?.still) : main
  const opening = {
    emblem: emblem?.url ?? null,
    photo: still ? (still.sizes?.w1600?.url ?? still.url!) : null,
    headline: page.hero?.headline ?? '',
    intro: page.hero?.intro ?? '',
    // REQ-104: with no photo, the hero is plain, on green or cream.
    green: page.hero?.background === 'green',
  }
  return (
    <Sampler
      photos={photos.slice(0, 4).map((p) => ({ src: p.sizes?.w560?.url ?? p.url!, alt: p.alt }))}
      opening={opening}
    />
  )
}
