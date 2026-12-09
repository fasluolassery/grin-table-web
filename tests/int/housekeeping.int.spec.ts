/**
 * Test uploads and GraphQL (ADR-0058): REQ-077, REQ-078.
 */
import { existsSync } from 'node:fs'
import path from 'node:path'

import config from '@/payload.config'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { beforeAll, describe, expect, it } from 'vitest'

import { TEST_MEDIA_DIR } from './testMediaDir'

let payload: Payload

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

describe('REQ-077: tests keep their uploads in their own folder', () => {
  it('REQ-077: a test upload is saved in media-test, not in media', async () => {
    expect(payload.collections.media.config.upload.staticDir).toBe(TEST_MEDIA_DIR)
    const name = `housekeeping-${Date.now()}.png`
    const png = await sharp({ create: { width: 4, height: 4, channels: 3, background: '#004547' } })
      .png()
      .toBuffer()
    await payload.create({
      collection: 'media',
      data: { alt: 'A photo' },
      file: { data: png, mimetype: 'image/png', name, size: png.length },
    })
    expect(existsSync(path.join(TEST_MEDIA_DIR, name))).toBe(true)
    expect(existsSync(path.resolve('media', name))).toBe(false)
  })
})

describe('REQ-078: GraphQL is off', () => {
  it('REQ-078: GraphQL is disabled and its routes are gone', () => {
    expect(payload.config.graphQL.disable).toBe(true)
    for (const route of ['graphql', 'graphql-playground']) {
      expect(existsSync(path.resolve('src/app/(payload)/api', route, 'route.ts'))).toBe(false)
    }
  })
})
