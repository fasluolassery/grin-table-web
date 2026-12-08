/**
 * Job openings (ADR-0035): REQ-018 to REQ-020, plus REQ-014 and REQ-015 for this collection.
 * Calls use overrideAccess: false with a real user (or none, for the public),
 * so the access rules in src/access are exercised.
 */
import config from '@/payload.config'
import { startOfTodayInIndia } from '@/access'
import type { JobOpening, User } from '@/payload-types'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { type ListIds, resetLists } from './lists.helper'

let payload: Payload
let n = 0
let admin: User
let editor: User
let lists: ListIds

const password = 'test-password-123'
const DAY = 24 * 60 * 60 * 1000

const newUser = (data: { role?: User['role'] }) =>
  payload.create({
    collection: 'users',
    data: {
      email: `jobs${++n}@test.local`,
      password,
      ...data,
    } as RequiredDataFromCollectionSlug<'users'>,
    overrideAccess: true,
  })

/** A minimal Lexical document with one paragraph. */
const text = (s: string) =>
  ({
    root: {
      type: 'root',
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
      children: [
        {
          type: 'paragraph',
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
          textFormat: 0,
          children: [
            { type: 'text', text: s, detail: 0, format: 0, mode: 'normal', style: '', version: 1 },
          ],
        },
      ],
    },
  }) as JobOpening['description']

type JobInput = Partial<Omit<JobOpening, 'team' | 'jobType'>> & {
  team?: number | string
  jobType?: number | string
}

const job = (data: JobInput = {}) =>
  ({
    title: `Job ${++n}`,
    team: lists.teams.Kitchen,
    jobType: lists['job-types']['Full-time'],
    description: text('Prep and line cooking.'),
    ...data,
  }) as RequiredDataFromCollectionSlug<'job-openings'>

const create = (user: User | null, data: JobInput = {}, draft = false) =>
  payload.create({
    collection: 'job-openings',
    data: { ...job(data), _status: draft ? 'draft' : 'published' },
    draft,
    overrideAccess: false,
    user,
  })

const publicFind = () => payload.find({ collection: 'job-openings', overrideAccess: false })

/** What the admin date picker stores for a day: about noon UTC on that day. */
const dayInIndia = (daysFromToday: number) =>
  new Date(startOfTodayInIndia().getTime() + daysFromToday * DAY + 17 * 60 * 60 * 1000)

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  for (const collection of ['job-openings', 'users'] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  lists = await resetLists(payload)
  await payload.db.deleteVersions({ collection: 'job-openings', where: {} })
  admin = await newUser({ role: 'admin' })
  editor = await newUser({ role: 'editor' })
})

describe('REQ-018: job opening fields and who manages them', () => {
  it('REQ-018: an editor can add an opening with every field', async () => {
    const closingDate = dayInIndia(10).toISOString()
    const j = await create(editor, {
      title: 'Commis Chef',
      team: lists.teams.Kitchen,
      jobType: lists['job-types']['Part-time'],
      howToApply: 'Send your CV to the restaurant.',
      closingDate,
    })
    expect((j.team as { name: string }).name).toBe('Kitchen')
    expect((j.jobType as { name: string }).name).toBe('Part-time')
    expect(j).toMatchObject({
      title: 'Commis Chef',
      howToApply: 'Send your CV to the restaurant.',
      closingDate,
    })
    expect(JSON.stringify(j.description)).toContain('Prep and line cooking.')
  })

  it('REQ-018: title, team, job type and description are required', async () => {
    for (const missing of ['title', 'team', 'jobType', 'description']) {
      const data = job() as Record<string, unknown>
      delete data[missing]
      await expect(
        payload.create({
          collection: 'job-openings',
          data: data as never,
          overrideAccess: false,
          user: editor,
        }),
        missing,
      ).rejects.toThrow()
    }
  })

  it('REQ-018: how to apply and closing date are optional', async () => {
    const j = await create(editor)
    expect(j.howToApply ?? null).toBeNull()
    expect(j.closingDate ?? null).toBeNull()
  })

  it('REQ-018: team and job type must be items from their lists', async () => {
    await expect(create(editor, { team: '000000000000000000000000' as never })).rejects.toThrow()
    await expect(create(editor, { jobType: '000000000000000000000000' as never })).rejects.toThrow()
  })

  it('REQ-018: how to apply is at most 500 characters', async () => {
    await expect(create(editor, { howToApply: 'x'.repeat(501) })).rejects.toThrow()
  })

  it('REQ-018: admins and editors can edit and delete; the public cannot add', async () => {
    const j = await create(admin)
    await payload.update({
      collection: 'job-openings',
      id: j.id,
      data: { title: 'Head Chef' },
      overrideAccess: false,
      user: editor,
    })
    await payload.delete({
      collection: 'job-openings',
      id: j.id,
      overrideAccess: false,
      user: editor,
    })
    await expect(create(null)).rejects.toThrow()
  })
})

describe('REQ-019: openings disappear from the public after their closing date', () => {
  it('REQ-019: the closing day itself is still open; the day before is closed', async () => {
    const today = await create(editor, { closingDate: dayInIndia(0).toISOString() })
    const later = await create(editor, { closingDate: dayInIndia(5).toISOString() })
    await create(editor, { closingDate: dayInIndia(-1).toISOString() })
    const seen = (await publicFind()).docs.map((d) => d.id).sort()
    expect(seen).toEqual([today.id, later.id].sort())
  })

  it('REQ-019: an opening with no closing date stays visible', async () => {
    await create(editor)
    expect((await publicFind()).totalDocs).toBe(1)
  })

  it('REQ-019: closed openings stay in the admin for signed-in users', async () => {
    await create(editor, { closingDate: dayInIndia(-30).toISOString() })
    expect((await publicFind()).totalDocs).toBe(0)
    const seen = await payload.find({
      collection: 'job-openings',
      overrideAccess: false,
      user: editor,
    })
    expect(seen.totalDocs).toBe(1)
  })

  it('REQ-019: "today" is the calendar day in India time', () => {
    // 20:00 UTC on 8 Dec is 01:30 on 9 Dec in India, so the day starts at 18:30 UTC on 8 Dec.
    expect(startOfTodayInIndia(new Date('2026-12-08T20:00:00Z')).toISOString()).toBe(
      '2026-12-08T18:30:00.000Z',
    )
    // 10:00 UTC on 8 Dec is 15:30 on 8 Dec in India.
    expect(startOfTodayInIndia(new Date('2026-12-08T10:00:00Z')).toISOString()).toBe(
      '2026-12-07T18:30:00.000Z',
    )
  })
})

describe('REQ-020: openings are listed newest first', () => {
  it('REQ-020: the public list comes newest first by default', async () => {
    const a = await create(editor, { createdAt: '2026-12-01T10:00:00.000Z' })
    const b = await create(editor, { createdAt: '2026-12-03T10:00:00.000Z' })
    const c = await create(editor, { createdAt: '2026-12-02T10:00:00.000Z' })
    expect((await publicFind()).docs.map((d) => d.id)).toEqual([b.id, c.id, a.id])
  })
})

describe('REQ-014 and REQ-015: drafts and versions for job openings', () => {
  it('REQ-014: a draft opening is hidden from the public', async () => {
    await create(editor, {}, true)
    expect((await publicFind()).totalDocs).toBe(0)
  })

  it('REQ-015: the public cannot read the version history', async () => {
    await create(editor)
    await expect(
      payload.findVersions({ collection: 'job-openings', overrideAccess: false }),
    ).rejects.toThrow()
  })
})
