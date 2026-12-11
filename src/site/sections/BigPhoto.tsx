import type { PhotoBlock } from '@/payload-types'

import { media } from '../data'
import { focusOf, srcSet } from '../images'

/**
 * REQ-104 (ADR-0061 Q210a, Q211a): one photo across the full width, like the facade
 * after a plain hero. Square on phones; cropped around the focal point set on it.
 */
export function BigPhoto({ block }: { block: PhotoBlock }) {
  const file = media(block.photo)
  if (!file) return null
  return (
    <figure className="big-photo" id={block.anchor || undefined}>
      <img
        className="photo"
        suppressHydrationWarning
        src={file.url!}
        srcSet={srcSet(file)}
        // On phones the square frame draws the photo about 1.5 times the screen width.
        sizes="(max-width: 720px) 150vw, 100vw"
        width={file.width ?? undefined}
        height={file.height ?? undefined}
        alt={file.alt}
        loading="lazy" // Q271a: below the first screen
        decoding="async"
        style={{ objectPosition: focusOf(file) }}
      />
    </figure>
  )
}
