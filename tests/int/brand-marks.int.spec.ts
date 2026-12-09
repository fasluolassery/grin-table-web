/**
 * Emblem and compact logos in Site details (ADR-0060): REQ-082, REQ-083.
 */
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { GET } from '@/app/(payload)/brand-icon/route'
import { getTabIcon } from '@/components/admin/brandLogos'
import config from '@/payload.config'
import type { Media } from '@/payload-types'
import { BRAND_MARKS, importBrandMarks } from '@/seed/brandMarks'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

let payload: Payload
let n = 0

const SVG = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><rect width="24" height="24"/></svg>',
)

const svg = (alt: string) =>
  payload.create({
    collection: 'media',
    data: { alt },
    file: { data: SVG, mimetype: 'image/svg+xml', name: `mark-${++n}.svg`, size: SVG.length },
  })

const NO_LOGOS = {
  onLight: null,
  onDark: null,
  emblem: null,
  compactOnDark: null,
  compactOnLight: null,
}

/** Sets the logos given; every other logo slot is emptied (a save keeps fields it omits). */
const logo = (data: Record<string, string | null>) =>
  payload.updateGlobal({ slug: 'site-details', data: { logo: { ...NO_LOGOS, ...data } } })

const icon = (query = '') => GET(new Request(`http://localhost:3001/brand-icon${query}`))

const fieldError = async (attempt: Promise<unknown>) => {
  const error = await attempt.then(
    () => null,
    (e: { data?: { errors?: { message: string }[] } }) => e,
  )
  expect(error, 'the save should fail').not.toBeNull()
  return error?.data?.errors?.map((e) => e.message).join(' ') ?? ''
}

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

afterAll(() => logo({}))

beforeEach(async () => {
  await logo({})
  await payload.db.deleteMany({ collection: 'media', where: {} })
})

describe('REQ-082: an emblem and two compact logos in Site details', () => {
  it('REQ-082: the three uploads are optional and hold SVG or PNG files', async () => {
    const [emblem, dark, light] = [await svg('E'), await svg('D'), await svg('L')]
    await logo({ emblem: emblem.id, compactOnDark: dark.id, compactOnLight: light.id })
    const details = await payload.findGlobal({ slug: 'site-details', depth: 0 })
    expect(details.logo).toMatchObject({
      emblem: emblem.id,
      compactOnDark: dark.id,
      compactOnLight: light.id,
    })
    await logo({}) // all empty is fine
  })

  it('REQ-082: a photo is refused', async () => {
    const data = await sharp({
      create: { width: 4, height: 4, channels: 3, background: '#004547' },
    })
      .jpeg()
      .toBuffer()
    const photo = await payload.create({
      collection: 'media',
      data: { alt: 'A photo' },
      file: { data, mimetype: 'image/jpeg', name: `photo-${++n}.jpg`, size: data.length },
    })
    expect(await fieldError(logo({ emblem: photo.id }))).toMatch(/not valid|invalid/i)
  })

  it('REQ-082: a file they use cannot be deleted', async () => {
    for (const slot of ['emblem', 'compactOnDark', 'compactOnLight']) {
      const file = await svg(slot)
      await logo({ [slot]: file.id })
      await expect(payload.delete({ collection: 'media', id: file.id })).rejects.toThrow(
        'Site details use this file',
      )
      await logo({})
    }
  })

  describe('the one-off command', () => {
    let dir: string
    beforeAll(() => {
      dir = mkdtempSync(path.join(tmpdir(), 'brand-marks-'))
      mkdirSync(path.join(dir, 'assets'))
      for (const { file } of Object.values(BRAND_MARKS)) writeFileSync(path.join(dir, file), SVG)
    })

    it('REQ-082: fills the empty slots with Jafer’s files (logos too, Q148a) and their descriptions', async () => {
      expect(await importBrandMarks(payload, dir)).toEqual([
        'onLight',
        'onDark',
        'emblem',
        'compactOnDark',
        'compactOnLight',
      ])
      const details = await payload.findGlobal({ slug: 'site-details', depth: 1 })
      expect((details.logo?.emblem as Media).alt).toBe('GrinTable emblem')
      expect((details.logo?.onDark as Media).alt).toBe('GrinTable by Castle Restaurants')
      expect((details.logo?.compactOnLight as Media).alt).toBe(
        'GrinTable logo, compact, for light backgrounds',
      )
    })

    it('REQ-082: running it again adds nothing, and a filled slot is left alone', async () => {
      const mine = await svg('Mine')
      await logo({ emblem: mine.id })
      expect(await importBrandMarks(payload, dir)).toEqual([
        'onLight',
        'onDark',
        'compactOnDark',
        'compactOnLight',
      ])
      expect(await importBrandMarks(payload, dir)).toEqual([])
      const details = await payload.findGlobal({ slug: 'site-details', depth: 0 })
      expect(details.logo?.emblem).toBe(mine.id)
      expect((await payload.count({ collection: 'media' })).totalDocs).toBe(5)
    })
  })
})

describe('REQ-083: the tab icon uses the emblem', () => {
  it('REQ-083: with an emblem, both light and dark tab icons are the emblem', async () => {
    const [emblem, onLight, onDark] = [await svg('E'), await svg('L'), await svg('D')]
    await logo({ emblem: emblem.id, onLight: onLight.id, onDark: onDark.id })
    const asked: string[] = []
    const realFetch = globalThis.fetch
    globalThis.fetch = (async (url: URL | string) => {
      asked.push(new URL(String(url)).pathname)
      return new Response('<svg/>', { headers: { 'content-type': 'image/svg+xml' } })
    }) as typeof fetch
    try {
      expect((await icon()).status).toBe(200)
      expect((await icon('?scheme=dark')).status).toBe(200)
    } finally {
      globalThis.fetch = realFetch
    }
    expect(asked).toEqual([emblem.url, emblem.url])
  })

  it('REQ-083: without an emblem, the tab icon is the logo for that mode', async () => {
    const [onLight, onDark] = [await svg('L'), await svg('D')]
    await logo({ onLight: onLight.id, onDark: onDark.id })
    expect((await getTabIcon(payload, false))?.url).toBe(onLight.url)
    expect((await getTabIcon(payload, true))?.url).toBe(onDark.url)
  })
})
