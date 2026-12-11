import config from '@payload-config'
import { getPayload } from 'payload'
import sharp from 'sharp'

import { PRIVACY_DRAFT } from '@/seed/privacyPage'

/**
 * REQ-101: the starting content has no photos, so there is no carousel to click. This adds
 * four test dishes with plain coloured test images, a hero photo and the emblem (REQ-118), and
 * publishes the privacy page (REQ-102). It refuses any database whose name lacks
 * "e2e", so it never writes test dishes into real content.
 */
const name = new URL(process.env.DATABASE_URL ?? 'mongodb://x/none').pathname.slice(1)
if (!name.includes('e2e')) {
  throw new Error(`Refusing to add test dishes to "${name}": use a scratch database.`)
}

const payload = await getPayload({ config })
// REQ-112: the dishes live in the Home page's Signature dishes section.
const page = await payload.findGlobal({ slug: 'home-page', depth: 0 })
const section = page.sections?.find((b) => b.blockType === 'dishes')
if (!section) throw new Error('The Home page has no Signature dishes section: seed it first.')
const adding = !section.dishes?.length
if (adding) {
  const colours = ['#004547', '#ffd18b', '#ff634a', '#1f5c5e']
  section.dishes = []
  for (const [i, background] of colours.entries()) {
    const data = await sharp({ create: { width: 800, height: 1000, channels: 3, background } })
      .png()
      .toBuffer()
    const photo = await payload.create({
      collection: 'media',
      data: { alt: `Test dish ${i + 1}` },
      file: { data, mimetype: 'image/png', name: `test-dish-${i + 1}.png`, size: data.length },
    })
    section.dishes.push({ name: `Test dish ${i + 1}`, photo: photo.id })
  }
  await payload.updateGlobal({
    slug: 'home-page',
    data: { sections: page.sections, _status: 'published' },
  })
}
payload.logger.info(`Test dishes: ${adding ? 'added 4' : 'already there'}.`)

// REQ-118 (ADR-0063 Q270a): a hero photo and the emblem, so the first screen has a photo to
// load and the opening veil shows, as on the real site. The photo is a photo-sized test image.
const hero = await payload.findGlobal({ slug: 'home-page', depth: 0 })
if (!hero.hero?.media) {
  const { data: pixels, info } = await sharp({
    create: {
      width: 2400,
      height: 1600,
      channels: 3,
      background: '#1f5c5e',
      noise: { type: 'gaussian', mean: 90, sigma: 40 },
    },
  })
    .blur(1.2)
    .raw()
    .toBuffer({ resolveWithObject: true })
  const data = await sharp(pixels, { raw: info }).jpeg({ quality: 82 }).toBuffer()
  const photo = await payload.create({
    collection: 'media',
    data: { alt: 'Test hero photo' },
    file: { data, mimetype: 'image/jpeg', name: 'test-hero.jpg', size: data.length },
  })
  await payload.updateGlobal({
    slug: 'home-page',
    data: { hero: { ...hero.hero, media: photo.id }, _status: 'published' },
  })
}
const details = await payload.findGlobal({ slug: 'site-details', depth: 0 })
if (!details.logo?.emblem) {
  const svg = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#ff634a"/></svg>',
  )
  const emblem = await payload.create({
    collection: 'media',
    data: { alt: 'Test emblem' },
    file: { data: svg, mimetype: 'image/svg+xml', name: 'test-emblem.svg', size: svg.length },
  })
  await payload.updateGlobal({
    slug: 'site-details',
    data: { logo: { ...details.logo, emblem: emblem.id } },
  })
}
payload.logger.info('Hero photo and emblem: in place.')

// REQ-102: the privacy page's starting draft, published here so the browser checks can open it.
await payload.updateGlobal({
  slug: 'privacy-page',
  data: { ...PRIVACY_DRAFT, _status: 'published' },
})
payload.logger.info('Privacy page: the starting draft, published.')
process.exit(0)
