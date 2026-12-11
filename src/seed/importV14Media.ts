import path from 'node:path'

import type { Payload } from 'payload'

import type { HomePage } from '@/payload-types'

import { V14_MEDIA, type V14File } from './v14Media'

type Media = typeof V14_MEDIA
export type Part = 'dishes' | 'gallery' | 'team' | 'eventVideos' | 'hero' | 'kitchen'
export type PartResult = 'added' | 'skipped' | 'no home page text'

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
  const result = {} as Record<Part, PartResult>
  const page = await payload.findGlobal({ slug: 'home-page', depth: 0 })
  const sections = page.sections ?? []
  if (!page.hero?.headline || !sections.length) {
    for (const part of ['dishes', 'gallery', 'team', 'eventVideos', 'hero', 'kitchen'] as const)
      result[part] = 'no home page text'
    return result
  }
  // REQ-097: the first block of each kind is the one v14's media belongs to.
  const restaurant = sections.find((b) => b.blockType === 'restaurant')
  const events = sections.find((b) => b.blockType === 'events')
  const dishes = sections.find((b) => b.blockType === 'dishes')
  const team = sections.find((b) => b.blockType === 'team')
  let changed = false
  /** Fills one part while it is empty (REQ-112 to REQ-114: each section holds its own). */
  const fill = async (part: Part, empty: boolean, add: () => Promise<void>) => {
    result[part] = 'skipped'
    if (!empty) return
    await add()
    result[part] = 'added'
    changed = true
  }

  await fill('dishes', Boolean(dishes && !dishes.dishes?.length), async () => {
    dishes!.dishes = []
    for (const dish of media.dishes)
      dishes!.dishes.push({ name: dish.name, photo: await upload(dish) })
  })
  // Q152b: v14 shows all its gallery photos on the home page.
  const galleryEmpty =
    Boolean(restaurant || events) && !restaurant?.photos?.length && !events?.photos?.length
  await fill('gallery', galleryEmpty, async () => {
    if (restaurant) {
      restaurant.photos = []
      for (const file of media.restaurant) restaurant.photos.push(await upload(file))
    }
    if (events) {
      events.photos = []
      for (const file of media.events) events.photos.push(await upload(file))
    }
  })
  await fill('team', Boolean(team && !team.photos?.length), async () => {
    team!.photos = []
    for (const file of media.team) team!.photos.push(await upload(file))
  })
  await fill('eventVideos', Boolean(events && !events.videos?.length), async () => {
    events!.videos = []
    for (const v of media.eventVideos)
      events!.videos.push({
        title: v.title,
        video: await upload(v.video),
        poster: await upload(v.still),
      })
  })
  await fill('kitchen', Boolean(restaurant && !restaurant.video), async () => {
    restaurant!.video = await upload(media.kitchen.video)
    restaurant!.still = await upload(media.kitchen.still)
  })

  const data: Partial<Pick<HomePage, 'hero' | 'sections'>> = {}
  result.hero = 'skipped'
  if (!page.hero.media) {
    data.hero = { ...page.hero, media: await upload(media.hero) }
    result.hero = 'added'
  }
  if (changed) data.sections = sections
  if (Object.keys(data).length)
    await payload.updateGlobal({ slug: 'home-page', data: { ...data, _status: 'published' } })

  return result
}
