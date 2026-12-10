import { readFile } from 'node:fs/promises'
import path from 'node:path'

import type { Payload } from 'payload'

import { IMAGE_SIZES } from '@/collections/Media'

const RESIZABLE = ['image/jpeg', 'image/png', 'image/webp']
const SMALLEST = Math.min(...IMAGE_SIZES.map((s) => s.width))

/**
 * REQ-076: makes the smaller copies for photos uploaded before they existed, by saving
 * each photo's own file again. Photos that already have them, or are too narrow, are left.
 */
export const addImageSizes = async (payload: Payload) => {
  const staticDir = payload.collections.media.config.upload.staticDir ?? 'media'
  const { docs } = await payload.find({
    collection: 'media',
    where: { mimeType: { in: RESIZABLE }, width: { greater_than_equal: SMALLEST } },
    pagination: false,
    depth: 0,
  })
  let added = 0
  for (const doc of docs) {
    // REQ-107 (Q234a): also when a size was added later (w1600), for photos wide enough.
    const missing = IMAGE_SIZES.some(
      (s) => (doc.width ?? 0) >= s.width && !doc.sizes?.[s.name]?.filename,
    )
    if (!missing || !doc.filename || !doc.mimeType) continue
    const data = await readFile(path.join(staticDir, doc.filename))
    await payload.update({
      collection: 'media',
      id: doc.id,
      data: {},
      file: { data, mimetype: doc.mimeType, name: doc.filename, size: data.length },
      overwriteExistingFiles: true,
    })
    added++
  }
  return { added, checked: docs.length }
}
