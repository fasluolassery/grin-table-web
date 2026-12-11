import { IMAGE_SIZES } from '@/collections/Media'
import type { Media } from '@/payload-types'

/**
 * REQ-085 (Q140a), REQ-107 (Q234a): every smaller copy plus the original, for the browser to
 * pick; none wider than `maxWidth` (Q273a: the hero on phones).
 */
export const srcSet = (file: Media, maxWidth = Infinity) =>
  [
    ...IMAGE_SIZES.map(({ name, width }) => {
      const copy = file.sizes?.[name]
      return copy?.url && (copy.width ?? width) <= maxWidth && `${copy.url} ${copy.width ?? width}w`
    }),
    file.width && file.width <= maxWidth && `${file.url} ${file.width}w`,
  ]
    .filter(Boolean)
    .join(', ') || undefined

/**
 * Where a photo is cropped around: the focal point editors set on it (REQ-065), or its
 * centre. Card photos use it, and the hero too (REQ-096 Q207a).
 */
export const focusOf = (file: Pick<Media, 'focalX' | 'focalY'>) =>
  `${file.focalX ?? 50}% ${file.focalY ?? 50}%`

export const isVideo = (file: Media | null) => Boolean(file?.mimeType?.startsWith('video/'))
