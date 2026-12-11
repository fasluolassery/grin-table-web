import { tmpdir } from 'node:os'

import type { Payload } from 'payload'

import { homePageWaiting } from './moveIntoSection'
import { oldRecords, storedHomeSections, type Raw } from './oldRecords'

export type PhotosVideosResult = {
  moved: { restaurantPhotos: number; eventPhotos: number; videos: number }
  /** Old items the site didn't show (unpublished, or not ticked for the home page). */
  leftOut: string[]
  waiting: string | null
  backups: string[]
  removed: string[]
}

const PHOTOS = ['gallery-photos', '_gallery-photos_versions'] as const
const CATEGORIES = ['gallery-categories', '_gallery-categories_versions'] as const
const VIDEOS = ['event-videos', '_event-videos_versions'] as const
const SECTIONS = ['restaurant', 'events'] as const

const id = (value: unknown) => (value === undefined || value === null ? '' : String(value))

/**
 * REQ-114 (ADR-0062 Q257a): moves what the Restaurant and Catering & Banquets sections showed
 * into the sections themselves, and publishes the Home page:
 * - each section's photos: the published gallery photos ticked "Show on home page" in the
 *   category the section picked, in their order;
 * - the published event videos, in their order, into Catering & Banquets.
 * A field that already holds something is left alone. Then each old list (gallery photos with
 * their categories, and event videos) is saved to a backup file and removed, once what it
 * filled holds something, or if it was empty. It waits, changing nothing, while the Home page
 * has unpublished changes. Safe to run again.
 */
export async function movePhotosAndVideosIntoSections(
  payload: Payload,
  backupDir = tmpdir(),
): Promise<PhotosVideosResult> {
  const result: PhotosVideosResult = {
    moved: { restaurantPhotos: 0, eventPhotos: 0, videos: 0 },
    leftOut: [],
    waiting: null,
    backups: [],
    removed: [],
  }
  const photos = await oldRecords(payload, PHOTOS)
  const categories = await oldRecords(payload, CATEGORIES)
  const videos = await oldRecords(payload, VIDEOS)
  if (!photos && !categories && !videos) return result

  const waiting = await homePageWaiting(payload)
  if (waiting) return { ...result, waiting }

  // The category each section picked, from the stored page (the CMS no longer has the field).
  const stored = await storedHomeSections(payload)
  const categoryOf = (blockType: string) =>
    id(stored.find((s) => s.blockType === blockType)?.galleryCategory)

  const shown = (p: Raw) => p._status === 'published' && p.showOnHome === true && p.photo
  const photosFor = (blockType: string) => {
    const category = categoryOf(blockType)
    return (photos?.docs ?? [])
      .filter((p) => shown(p) && category && id(p.category) === category)
      .map((p) => id(p.photo))
  }
  const wanted = { restaurant: photosFor('restaurant'), events: photosFor('events') }
  const publishedVideos = (videos?.docs ?? []).filter(
    (v) => v._status === 'published' && v.video && v.poster,
  )
  result.leftOut = [
    ...(photos?.docs ?? [])
      .filter((p) => !SECTIONS.some((s) => wanted[s].includes(id(p.photo)) && shown(p)))
      .map((p) => `gallery photo ${id(p.photo)}`),
    ...(videos?.docs ?? [])
      .filter((v) => !publishedVideos.includes(v))
      .map((v) => `event video ${String(v.title)}`),
  ]

  const read = async () =>
    (await payload.findGlobal({ slug: 'home-page', depth: 0, draft: false })).sections ?? []
  const sections = await read()
  const restaurant = sections.find((b) => b.blockType === 'restaurant')
  const events = sections.find((b) => b.blockType === 'events')
  let changed = false
  if (restaurant && !restaurant.photos?.length && wanted.restaurant.length) {
    restaurant.photos = wanted.restaurant
    result.moved.restaurantPhotos = wanted.restaurant.length
    changed = true
  }
  if (events && !events.photos?.length && wanted.events.length) {
    events.photos = wanted.events
    result.moved.eventPhotos = wanted.events.length
    changed = true
  }
  if (events && !events.videos?.length && publishedVideos.length) {
    events.videos = publishedVideos.map((v) => ({
      title: String(v.title),
      video: id(v.video),
      poster: id(v.poster),
    }))
    result.moved.videos = publishedVideos.length
    changed = true
  }
  if (changed)
    await payload.updateGlobal({ slug: 'home-page', data: { sections, _status: 'published' } })

  // Each old list goes only once what it filled holds something, or if it was empty.
  const after = await read()
  const holds = (blockType: string, field: 'photos' | 'videos') => {
    const value = (
      after.find((b) => b.blockType === blockType) as unknown as Record<string, unknown>
    )?.[field]
    return Array.isArray(value) && value.length > 0
  }
  const remove = async (old: Awaited<ReturnType<typeof oldRecords>>, label: string) => {
    if (!old) return
    const { backup, removed } = await old.backUpAndRemove(backupDir, label)
    result.backups.push(backup)
    result.removed.push(...removed)
  }
  const photosDone =
    (photos?.docs.length ?? 0) === 0 ||
    (SECTIONS.some((s) => wanted[s].length > 0) &&
      SECTIONS.every((s) => wanted[s].length === 0 || holds(s, 'photos')))
  if (photosDone) {
    await remove(photos, 'gallery-photos')
    await remove(categories, 'gallery-categories') // only gallery photos used them
  }
  if ((videos?.docs.length ?? 0) === 0 || holds('events', 'videos'))
    await remove(videos, 'event-videos')
  return result
}
