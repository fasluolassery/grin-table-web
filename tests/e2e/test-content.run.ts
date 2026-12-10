import config from '@payload-config'
import { getPayload } from 'payload'
import sharp from 'sharp'

/**
 * REQ-101: the starting content has no photos, so there is no carousel to click. This adds
 * four test dishes with plain coloured test images. It refuses any database whose name lacks
 * "e2e", so it never writes test dishes into real content.
 */
const name = new URL(process.env.DATABASE_URL ?? 'mongodb://x/none').pathname.slice(1)
if (!name.includes('e2e')) {
  throw new Error(`Refusing to add test dishes to "${name}": use a scratch database.`)
}

const payload = await getPayload({ config })
const existing = await payload.count({ collection: 'signature-dishes' })
if (existing.totalDocs === 0) {
  const colours = ['#004547', '#ffd18b', '#ff634a', '#1f5c5e']
  for (const [i, background] of colours.entries()) {
    const data = await sharp({ create: { width: 800, height: 1000, channels: 3, background } })
      .png()
      .toBuffer()
    const photo = await payload.create({
      collection: 'media',
      data: { alt: `Test dish ${i + 1}` },
      file: { data, mimetype: 'image/png', name: `test-dish-${i + 1}.png`, size: data.length },
    })
    await payload.create({
      collection: 'signature-dishes',
      data: { name: `Test dish ${i + 1}`, photo: photo.id, _status: 'published' },
    })
  }
}
payload.logger.info(`Test dishes: ${existing.totalDocs === 0 ? 'added 4' : 'already there'}.`)
process.exit(0)
