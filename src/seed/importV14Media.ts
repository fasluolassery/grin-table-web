import path from 'node:path'

import type { Payload } from 'payload'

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
  const isEmpty = async (
    collection: 'signature-dishes' | 'gallery-photos' | 'team-members' | 'event-videos',
  ) => (await payload.count({ collection })).totalDocs === 0
  const published = { _status: 'published' } as const

  const result = {} as Record<Part, PartResult>

  result.dishes = 'skipped'
  if (await isEmpty('signature-dishes')) {
    for (const dish of media.dishes) {
      await payload.create({
        collection: 'signature-dishes',
        data: { name: dish.name, photo: await upload(dish), ...published },
      })
    }
    result.dishes = 'added'
  }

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

  result.team = 'skipped'
  if (await isEmpty('team-members')) {
    for (const file of media.team) {
      await payload.create({
        collection: 'team-members',
        data: { photo: await upload(file), ...published },
      })
    }
    result.team = 'added'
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
  // REQ-090 (Q151a): point the two sections at v14's categories, if not set yet.
  if (page.hero?.headline && (!page.restaurant?.galleryCategory || !page.events?.galleryCategory)) {
    const idOf = async (name: string) =>
      (
        await payload.find({
          collection: 'gallery-categories',
          where: { name: { equals: name } },
          limit: 1,
          depth: 0,
        })
      ).docs[0]?.id
    const restaurant =
      page.restaurant?.galleryCategory || (await idOf(GALLERY_CATEGORIES.restaurant))
    const events = page.events?.galleryCategory || (await idOf(GALLERY_CATEGORIES.events))
    await payload.updateGlobal({
      slug: 'home-page',
      data: {
        restaurant: { ...page.restaurant, galleryCategory: restaurant ?? null },
        events: { ...page.events, galleryCategory: events ?? null },
      } as object,
    })
    Object.assign(page, await payload.findGlobal({ slug: 'home-page', depth: 0 }))
  }
  if (!page.hero?.headline) {
    result.hero = result.kitchen = 'no home page text'
  } else {
    const data: { hero?: object; restaurant?: object } = {}
    result.hero = 'skipped'
    if (!page.hero.media) {
      data.hero = { ...page.hero, media: await upload(media.hero) }
      result.hero = 'added'
    }
    result.kitchen = 'skipped'
    if (!page.restaurant?.video) {
      data.restaurant = {
        ...page.restaurant,
        video: await upload(media.kitchen.video),
        still: await upload(media.kitchen.still),
      }
      result.kitchen = 'added'
    }
    if (Object.keys(data).length) await payload.updateGlobal({ slug: 'home-page', data })
  }

  return result
}
