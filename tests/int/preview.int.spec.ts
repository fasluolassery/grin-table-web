import { getPayload, type Payload } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { AUTOSAVE_MS, PREVIEW_SIZES, previewUrl, safePath } from '@/lib/preview'
import { V14_HOME_PAGE } from '@/seed/homePage'
import { publishLegacyGlobals } from '@/seed/publishLegacy'
import type { HomePage, User } from '@/payload-types'

let payload: Payload
let editor: User

const publish = (data: Partial<HomePage>) =>
  payload.updateGlobal({
    slug: 'home-page',
    data: { ...data, _status: 'published' },
    overrideAccess: true,
  })
const draft = (data: Partial<HomePage>) =>
  payload.updateGlobal({ slug: 'home-page', data, draft: true, overrideAccess: true })
const readAs = (user: User | null, draft: boolean) =>
  payload.findGlobal({ slug: 'home-page', draft, overrideAccess: false, user })

const page = (headline: string) => {
  const p = structuredClone(V14_HOME_PAGE) as unknown as Partial<HomePage>
  // No photos: other test files may have deleted the ones a leftover page points at.
  p.hero = { ...p.hero!, headline, media: null, still: null, phoneMedia: null, phoneStill: null }
  p.seo = { ...p.seo!, shareImage: null }
  return p
}

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  await payload.db.deleteMany({ collection: 'users', where: {} })
  editor = (await payload.create({
    collection: 'users',
    data: { email: `ed-${Date.now()}@test.local`, password: 'test-password-123', role: 'editor' },
    overrideAccess: true,
  })) as User
  await publish(page('Published headline'))
})

describe('REQ-098: live preview of unpublished changes (Q214a–Q217a)', () => {
  it('REQ-098: a draft of the home page is not live; visitors still read the published page', async () => {
    await draft(page('Draft headline'))
    expect((await readAs(null, false)).hero?.headline).toBe('Published headline')
    expect((await readAs(editor, true)).hero?.headline).toBe('Draft headline')
  })

  it('REQ-098: a visitor who asks for the draft still gets the published page', async () => {
    await draft(page('Draft headline'))
    expect((await readAs(null, true)).hero?.headline).toBe('Published headline')
  })

  it('REQ-098: publishing makes the draft live', async () => {
    await draft(page('Draft headline'))
    await publish(page('Draft headline'))
    expect((await readAs(null, false)).hero?.headline).toBe('Draft headline')
  })

  it('REQ-098: the home page, header and the four item lists save drafts by themselves and offer the preview panel', () => {
    const configs = [
      ...payload.globals.config.filter((g) => ['home-page', 'header'].includes(g.slug)),
      ...['signature-dishes', 'team-members', 'gallery-photos', 'event-videos'].map(
        (slug) => payload.collections[slug as 'team-members'].config,
      ),
    ]
    expect(configs).toHaveLength(6)
    for (const c of configs) {
      expect(c.versions, c.slug).toMatchObject({ drafts: { autosave: { interval: AUTOSAVE_MS } } })
      expect(c.admin.livePreview, c.slug).toMatchObject({
        url: previewUrl('/'),
        breakpoints: PREVIEW_SIZES,
      })
    }
  })

  it('REQ-098: preview only ever opens a page of this site', () => {
    expect(safePath('/#team')).toBe('/#team')
    for (const bad of ['//evil.example', 'https://evil.example', '/\\evil.example', '', null])
      expect(safePath(bad)).toBe('/')
  })
})

describe('REQ-098: content saved before drafts is published once', () => {
  const wipe = async () => {
    await payload.db.deleteVersions({ globalSlug: 'home-page', where: {} })
    const { globals } = payload.db as unknown as {
      globals: { deleteMany: (q: object) => Promise<unknown> }
    }
    await globals.deleteMany({ globalType: 'home-page' })
  }

  it('REQ-098: a page with no published/draft mark is published, so visitors read it again', async () => {
    await wipe()
    // As stored before drafts existed: straight into MongoDB, with no mark.
    const { globals } = payload.db as unknown as {
      globals: { collection: { insertOne: (doc: object) => Promise<unknown> } }
    }
    await globals.collection.insertOne({ globalType: 'home-page', ...page('Old headline') })
    expect((await readAs(null, false)).hero?.headline).toBeUndefined()
    const { published } = await publishLegacyGlobals(payload)
    expect(published).toContain('home-page')
    expect((await readAs(null, false)).hero?.headline).toBe('Old headline')
  })

  it('REQ-098: it leaves a published page and its pending draft alone', async () => {
    await draft(page('Draft headline'))
    const { published } = await publishLegacyGlobals(payload)
    expect(published).not.toContain('home-page')
    expect((await readAs(null, false)).hero?.headline).toBe('Published headline')
    expect((await readAs(editor, true)).hero?.headline).toBe('Draft headline')
  })
})
