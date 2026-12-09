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

export const isVideo = (file: Media | null) => Boolean(file?.mimeType?.startsWith('video/'))
