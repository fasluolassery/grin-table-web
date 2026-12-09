import DOMPurify from 'dompurify'
import { JSDOM } from 'jsdom'
import { APIError, type CollectionBeforeOperationHook } from 'payload'

/** ADR-0047 Q92a: what Media accepts. */
export const IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'image/svg+xml',
] as const
export const VIDEO_TYPES = ['video/mp4', 'video/webm'] as const

const MB = 1024 * 1024
/** ADR-0047 Q93a. */
export const MAX_IMAGE_BYTES = 10 * MB
export const MAX_VIDEO_BYTES = 100 * MB

const mb = (bytes: number) => `${(bytes / MB).toFixed(1)} MB`

/** ADR-0047 Q94a: removes scripts, event handlers and outside links from an SVG. */
export const cleanSvg = (svg: string): string => {
  const { window } = new JSDOM('')
  const purify = DOMPurify(window as unknown as Parameters<typeof DOMPurify>[0])
  return purify.sanitize(svg, {
    USE_PROFILES: { svg: true, svgFilters: true },
    FORBID_TAGS: ['foreignObject', 'use'],
  })
}

/** REQ-055, REQ-056: size limits by type, and SVG cleaning, before the file is saved. */
export const checkUpload: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  if (operation !== 'create' && operation !== 'update') return args
  const file = req.file
  if (!file) return args
  const isVideo = (VIDEO_TYPES as readonly string[]).includes(file.mimetype)
  const limit = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES
  if (file.size > limit) {
    throw new APIError(
      `${isVideo ? 'Videos' : 'Images'} can be at most ${mb(limit)}; this file is ${mb(file.size)}.`,
      413,
      null,
      true,
    )
  }
  if (file.mimetype === 'image/svg+xml') {
    const cleaned = cleanSvg(file.data.toString('utf8'))
    if (!cleaned.trim()) throw new APIError('This SVG file could not be read.', 400, null, true)
    file.data = Buffer.from(cleaned, 'utf8')
    file.size = file.data.length
  }
  return args
}
