/**
 * Drafts, version history and order (ADR-0032), on the content that has them since ADR-0062:
 * the Home page and the lists inside its sections. REQ-014 to REQ-016.
 */
import config from '@/payload.config'
import type { HomePage, User } from '@/payload-types'
import { blockOf } from '@/lib/blocks'
import { V14_HOME_PAGE } from '@/seed/homePage'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { emptyHomePage } from './home-page.helper'

let payload: Payload
let editor: User
let n = 0

const page = (headline: string, links: string[] = []) => {
  const p = structuredClone(V14_HOME_PAGE) as unknown as HomePage
  p.hero!.headline = headline
  blockOf(p, 'careers')!.buttons = links.map((label) => ({
    label,
    link: '/#enquiry',
    style: 'filled',
  })) as never
  return p
}
const save = (data: HomePage, draft = false) =>
  payload.updateGlobal({
    slug: 'home-page',
    data: { ...data, _status: draft ? 'draft' : 'published' },
    draft,
    overrideAccess: false,
    user: editor,
  })
const readAs = (user: User | null, draft = false) =>
  payload.findGlobal({ slug: 'home-page', draft, overrideAccess: false, user })

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  await emptyHomePage(payload)
  await payload.db.deleteMany({ collection: 'users', where: {} })
  editor = (await payload.create({
    collection: 'users',
    data: {
      email: `drafts${++n}@test.local`,
      password: 'test-password-123',
      role: 'editor',
    } as RequiredDataFromCollectionSlug<'users'>,
    overrideAccess: true,
  })) as User
  await save(page('Published'))
})

describe('REQ-014 to REQ-016 on the Home page', () => {
  it('REQ-014: a draft is hidden from the public but visible to signed-in users', async () => {
    await save(page('Draft'), true)
    expect((await readAs(null, true)).hero?.headline).toBe('Published')
    expect((await readAs(editor, true)).hero?.headline).toBe('Draft')
  })

  it('REQ-015: editors see the version history and can restore an earlier version', async () => {
    await save(page('Second'))
    const versions = await payload.findGlobalVersions({
      slug: 'home-page',
      overrideAccess: false,
      user: editor,
    })
    const first = versions.docs.find((v) => v.version.hero?.headline === 'Published')
    expect(first).toBeDefined()
    await payload.restoreGlobalVersion({
      slug: 'home-page',
      id: String(first!.id),
      overrideAccess: false,
      user: editor,
    })
    expect((await readAs(null)).hero?.headline).toBe('Published')
  })

  it('REQ-015: the public cannot read the version history', async () => {
    await expect(
      payload.findGlobalVersions({ slug: 'home-page', overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('REQ-016: rows in a section keep the order the editor dragged them into', async () => {
    await save(page('Published', ['One', 'Two']))
    await save(page('Published', ['Two', 'One']))
    const buttons = blockOf(await readAs(null), 'careers')?.buttons ?? []
    expect(buttons.map((b) => b.label)).toEqual(['Two', 'One'])
  })
})
