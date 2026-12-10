import type { Media } from '@/payload-types'

/** REQ-085 (Q140a): the 560 and 1000 pixel copies plus the original, for the browser to pick. */
export const srcSet = (file: Media) =>
  [
    file.sizes?.w560?.url && `${file.sizes.w560.url} 560w`,
    file.sizes?.w1000?.url && `${file.sizes.w1000.url} 1000w`,
    file.width && `${file.url} ${file.width}w`,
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
