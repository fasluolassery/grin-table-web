import path from 'node:path'

import type { Payload } from 'payload'

import type { HomePage } from '@/payload-types'

import { V14_MEDIA, type V14File } from './v14Media'

type Media = typeof V14_MEDIA
export type Part = 'dishes' | 'gallery' | 'team' | 'eventVideos' | 'hero' | 'kitchen'
export type PartResult = 'added' | 'skipped' | 'no categories' | 'no home page text'

const GALLERY_CATEGORIES = { restaurant: 'The Restaurant', events: 'Events' } as const

/**
 * REQ-073: imports v14's photos and videos from a copy of Jafer's repo (`dir`), with
 * v14's own descriptions (Q121a). Each part is filled only while it is still empty,
 * so nothing an editor added is ever touched or doubled.
 */
export const importV14Media = async (
  payload: Payload,
  dir: string,
  media: Media = V14_MEDIA,
): Promise<Record<Part, PartResult>> => {
  const upload = async ({ file, alt }: V14File) =>
    (
      await payload.create({
        collection: 'media',
        data: { alt },
        filePath: path.join(dir, file),
      })
    ).id
  const isEmpty = async (collection: 'gallery-photos' | 'event-videos') =>
    (await payload.count({ collection })).totalDocs === 0
  const published = { _status: 'published' } as const

  const result = {} as Record<Part, PartResult>

  result.gallery = 'skipped'
  if (await isEmpty('gallery-photos')) {
    const ids: Partial<Record<keyof typeof GALLERY_CATEGORIES, string>> = {}
    for (const [key, name] of Object.entries(GALLERY_CATEGORIES)) {
      const { docs } = await payload.find({
        collection: 'gallery-categories',
        where: { name: { equals: name } },
        limit: 1,
        depth: 0,
      })
      ids[key as keyof typeof GALLERY_CATEGORIES] = docs[0] && String(docs[0].id)
    }
    if (!ids.restaurant || !ids.events) {
      result.gallery = 'no categories'
    } else {
      for (const [key, files] of [
        ['restaurant', media.restaurant],
        ['events', media.events],
      ] as const) {
        for (const file of files) {
          await payload.create({
            collection: 'gallery-photos',
            data: {
              photo: await upload(file),
              category: ids[key]!,
              showOnHome: true, // Q152b: v14 shows them all on the home page
              ...published,
            },
          })
        }
      }
      result.gallery = 'added'
    }
  }

  result.eventVideos = 'skipped'
  if (await isEmpty('event-videos')) {
    for (const v of media.eventVideos) {
      await payload.create({
        collection: 'event-videos',
        data: {
          title: v.title,
          video: await upload(v.video),
          poster: await upload(v.still),
          ...published,
        },
      })
    }
    result.eventVideos = 'added'
  }

  const page = await payload.findGlobal({ slug: 'home-page', depth: 0 })
  const sections = page.sections ?? []
  // REQ-097: the first block of each kind is the one v14's media belongs to.
  const restaurant = sections.find((b) => b.blockType === 'restaurant')
  const events = sections.find((b) => b.blockType === 'events')
  const dishes = sections.find((b) => b.blockType === 'dishes')
  if (!page.hero?.headline || !sections.length) {
    result.hero = result.kitchen = result.dishes = result.team = 'no home page text'
    return result
  }
  let changed = false
  // REQ-090 (Q151a): point the two sections at v14's categories, if not set yet.
  const categoryId = async (name: string) =>
    (
      await payload.find({
        collection: 'gallery-categories',
        where: { name: { equals: name } },
        limit: 1,
        depth: 0,
      })
    ).docs[0]?.id ?? null
  if (restaurant && !restaurant.galleryCategory) {
    restaurant.galleryCategory = await categoryId(GALLERY_CATEGORIES.restaurant)
    changed = true
  }
  if (events && !events.galleryCategory) {
    events.galleryCategory = await categoryId(GALLERY_CATEGORIES.events)
    changed = true
  }
  // REQ-112: the Signature dishes section holds its own dishes.
  result.dishes = 'skipped'
  if (dishes && !dishes.dishes?.length) {
    dishes.dishes = []
    for (const dish of media.dishes)
      dishes.dishes.push({ name: dish.name, photo: await upload(dish) })
    result.dishes = 'added'
    changed = true
  }
  // REQ-113: the Team section holds its own photos.
  const team = sections.find((b) => b.blockType === 'team')
  result.team = 'skipped'
  if (team && !team.photos?.length) {
    team.photos = []
    for (const file of media.team) team.photos.push(await upload(file))
    result.team = 'added'
    changed = true
  }
  const data: Partial<Pick<HomePage, 'hero' | 'sections'>> = {}
  result.hero = 'skipped'
  if (!page.hero.media) {
    data.hero = { ...page.hero, media: await upload(media.hero) }
    result.hero = 'added'
  }
  result.kitchen = 'skipped'
  if (restaurant && !restaurant.video) {
    restaurant.video = await upload(media.kitchen.video)
    restaurant.still = await upload(media.kitchen.still)
    result.kitchen = 'added'
    changed = true
  }
  if (changed) data.sections = sections
  if (Object.keys(data).length)
    await payload.updateGlobal({ slug: 'home-page', data: { ...data, _status: 'published' } })

  return result
}
