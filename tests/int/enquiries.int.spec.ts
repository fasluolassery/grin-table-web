/**
 * Enquiries (ADR-0054): REQ-068 to REQ-072.
 * Visitors send the form with overrideAccess: false and no user, from a given connection,
 * so the access rules and the spam checks are exercised.
 */
import { ENQUIRIES_PER_HOUR, TRAP_FIELD, fingerprint } from '@/collections/Enquiries'
import config from '@/payload.config'
import { PAGE_WORDS } from '@/globals/pageWords'
import { V14_HOME_PAGE } from '@/seed/homePage'
import type { Enquiry, User } from '@/payload-types'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { type ListIds, resetLists } from './lists.helper'

/** v15's section blocks, with one block's fields changed. */
const withBlock = (type: string, changes: object) =>
  structuredClone(V14_HOME_PAGE.sections).map((b) =>
    b.blockType === type ? { ...b, ...changes } : b,
  )

let payload: Payload
let n = 0
let admin: User
let editor: User
let lists: ListIds

const newUser = (data: { role?: User['role'] }) =>
  payload.create({
    collection: 'users',
    data: {
      email: `enquiry${++n}@test.local`,
      password: 'test-password-123',
      ...data,
    } as RequiredDataFromCollectionSlug<'users'>,
    overrideAccess: true,
  })

/** A date n days from today, India time, at noon. */
const day = (offset: number) => {
  const d = new Date(Date.now() + offset * 24 * 60 * 60 * 1000)
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d)
  return new Date(`${ymd}T12:00:00+05:30`).toISOString()
}

const catering = (changes: Record<string, unknown> = {}) => ({
  type: 'catering',
  name: 'Anu',
  mobile: '95264 48899',
  eventDate: day(10),
  guests: lists['guest-ranges']['50 to 100'],
  cateringOccasion: lists['catering-occasions'].Wedding,
  venue: 'Perinthalmanna',
  ...changes,
})

const banquet = (changes: Record<string, unknown> = {}) => ({
  type: 'banquet',
  name: 'Ravi',
  mobile: '+91 98765 43210',
  eventDate: day(3),
  guests: lists['guest-ranges']['20 to 50'],
  banquetOccasion: lists['banquet-occasions'].Birthday,
  ...changes,
})

let ip = 0
/** A visitor sending the form, from a connection (a new one each time unless given). */
const send = (data: Record<string, unknown>, from = `10.0.0.${++ip}`) =>
  payload.create({
    collection: 'enquiries',
    data: data as RequiredDataFromCollectionSlug<'enquiries'>,
    overrideAccess: false,
    req: { headers: new Headers({ 'x-forwarded-for': from }) },
  })

/** The message Payload gives for one field (its summary names only the field). */
const fieldError = async (attempt: Promise<unknown>) => {
  const error = await attempt.then(
    () => null,
    (e: { data?: { errors?: { message: string }[] } }) => e,
  )
  expect(error, 'the save should fail').not.toBeNull()
  return error?.data?.errors?.map((e) => e.message).join(' ') ?? ''
}

const as = (user: User) => ({ overrideAccess: false, user })

const setPage = (sections: unknown[]) =>
  payload.updateGlobal({
    slug: 'home-page',
    data: { ...structuredClone(V14_HOME_PAGE), sections } as never,
  })

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  for (const collection of ['enquiries', 'users'] as const) {
    await payload.db.deleteMany({ collection, where: {} })
  }
  lists = await resetLists(payload)
  // v15's page, with its enquiry form on (REQ-093: visitors can send only then)
  await setPage(structuredClone(V14_HOME_PAGE.sections))
  admin = await newUser({ role: 'admin' })
  editor = await newUser({ role: 'editor' })
})

describe("REQ-068: v14's form: a catering or banquet enquiry", () => {
  it('REQ-068: a visitor sends a catering enquiry; it starts as New', async () => {
    const e = await send(catering())
    expect(e.status).toBe('new')
    const [read] = (await payload.find({ collection: 'enquiries', ...as(editor) })).docs
    expect(read.name).toBe('Anu')
    expect((read.cateringOccasion as { name: string }).name).toBe('Wedding')
    expect((read.guests as { name: string }).name).toBe('50 to 100')
    expect(read.venue).toBe('Perinthalmanna')
  })

  it('REQ-068: a visitor sends a banquet enquiry', async () => {
    const e = await send(banquet())
    expect(e.type).toBe('banquet')
  })

  it('REQ-068: type, name, mobile, event date and guests are required', async () => {
    for (const missing of ['type', 'name', 'mobile', 'eventDate', 'guests']) {
      const data = catering()
      delete (data as Record<string, unknown>)[missing]
      await expect(send(data), missing).rejects.toThrow()
    }
  })

  it('REQ-068: the occasion is required, from the list for its own type', async () => {
    expect(await fieldError(send(catering({ cateringOccasion: null })))).toContain(
      'Pick the occasion.',
    )
    expect(await fieldError(send(banquet({ banquetOccasion: null })))).toContain(
      'Pick the occasion.',
    )
    await expect(
      send(catering({ cateringOccasion: lists['banquet-occasions'].Birthday })),
    ).rejects.toThrow()
  })

  it('REQ-068: the venue is optional', async () => {
    await send(catering({ venue: undefined }))
  })

  it('REQ-068: a visitor cannot set the status', async () => {
    const e = await send(catering({ status: 'done' }))
    expect(e.status).toBe('new')
  })
})

describe('REQ-069: who can see and change enquiries', () => {
  it('REQ-069: the public cannot read enquiries', async () => {
    await send(catering())
    await expect(payload.find({ collection: 'enquiries', overrideAccess: false })).rejects.toThrow()
  })

  it("REQ-069: an editor changes the status, but not the visitor's answers", async () => {
    const e = await send(catering())
    const changed = await payload.update({
      collection: 'enquiries',
      id: e.id,
      data: { status: 'called', name: 'Changed', mobile: '9000000000' },
      ...as(editor),
    })
    expect(changed.status).toBe('called')
    expect(changed.name).toBe('Anu')
    expect(changed.mobile).toBe('95264 48899')
  })

  it('REQ-069: the status is New, Called or Done', async () => {
    const e = await send(catering())
    await expect(
      payload.update({
        collection: 'enquiries',
        id: e.id,
        data: { status: 'lost' as Enquiry['status'] },
        ...as(editor),
      }),
    ).rejects.toThrow()
  })

  it('REQ-069: a past event date does not block changing the status', async () => {
    const e = await send(catering())
    await payload.db.updateOne({ collection: 'enquiries', id: e.id, data: { eventDate: day(-5) } })
    const changed = await payload.update({
      collection: 'enquiries',
      id: e.id,
      data: { status: 'done' },
      ...as(editor),
    })
    expect(changed.status).toBe('done')
  })

  it('REQ-069: only admins delete', async () => {
    const e = await send(catering())
    await expect(
      payload.delete({ collection: 'enquiries', id: e.id, ...as(editor) }),
    ).rejects.toThrow()
    await payload.delete({ collection: 'enquiries', id: e.id, ...as(admin) })
  })

  it('REQ-069: the connection fingerprint is never shown', async () => {
    await send(catering())
    const [read] = (await payload.find({ collection: 'enquiries', ...as(admin) })).docs
    expect(read).not.toHaveProperty('source')
  })
})

describe('REQ-070: mobile number and event date', () => {
  it('REQ-070: Indian mobiles only (Q118a), spaces and +91 allowed', async () => {
    for (const ok of [
      '9526448899',
      '95264 48899',
      '+91 95264 48899',
      '+919526448899',
      '09526448899',
    ]) {
      await send(catering({ mobile: ok }))
    }
    for (const bad of ['12345', '5526448899', '+44 7700 900123', '95264488990', 'call me']) {
      expect(await fieldError(send(catering({ mobile: bad }))), bad).toContain(
        'Enter a 10-digit Indian mobile number',
      )
    }
  })

  it('REQ-070: the event date is today or later, India time (Q119a)', async () => {
    await send(catering({ eventDate: day(0) }))
    expect(await fieldError(send(catering({ eventDate: day(-1) })))).toContain(
      'Pick today or a later date.',
    )
  })
})

describe("REQ-071: the form's choices are editable lists", () => {
  it("REQ-071: the lists start with v14's choices, in order", async () => {
    const names = async (collection: 'guest-ranges' | 'catering-occasions' | 'banquet-occasions') =>
      (await payload.find({ collection, sort: '_order' })).docs.map((d) => d.name)
    expect(await names('guest-ranges')).toEqual([
      '20 to 50',
      '50 to 100',
      '100 to 200',
      '200 or more',
    ])
    expect(await names('catering-occasions')).toEqual([
      'Wedding',
      'Family function',
      'Office gathering',
      'Other',
    ])
    expect(await names('banquet-occasions')).toEqual([
      'Family celebration',
      'Birthday',
      'Engagement or wedding',
      'Corporate event',
      'Other',
    ])
  })

  it('REQ-071: the public reads the lists, to show the form', async () => {
    const { totalDocs } = await payload.find({ collection: 'guest-ranges', overrideAccess: false })
    expect(totalDocs).toBe(4)
  })

  it('REQ-071: a choice an enquiry uses cannot be deleted', async () => {
    await send(catering())
    await expect(
      payload.delete({
        collection: 'catering-occasions',
        id: lists['catering-occasions'].Wedding,
        ...as(editor),
      }),
    ).rejects.toThrow('1 enquiry uses this catering occasion.')
    await expect(
      payload.delete({
        collection: 'guest-ranges',
        id: lists['guest-ranges']['50 to 100'],
        ...as(editor),
      }),
    ).rejects.toThrow('1 enquiry uses this guest range.')
  })
})

describe('REQ-072: spam protection', () => {
  it('REQ-072: a filled-in trap field is refused, and nothing is stored', async () => {
    await expect(send({ ...catering(), [TRAP_FIELD]: 'https://spam.example' })).rejects.toThrow(
      'Your enquiry could not be sent.',
    )
    expect((await payload.count({ collection: 'enquiries' })).totalDocs).toBe(0)
  })

  it(`REQ-072: at most ${ENQUIRIES_PER_HOUR} an hour from one connection`, async () => {
    for (let i = 0; i < ENQUIRIES_PER_HOUR; i++) await send(catering(), '203.0.113.9')
    await expect(send(catering(), '203.0.113.9')).rejects.toThrow('Too many enquiries')
    // Another connection is not affected.
    await send(catering(), '203.0.113.10')
  })

  it('REQ-072: enquiries older than an hour do not count', async () => {
    for (let i = 0; i < ENQUIRIES_PER_HOUR; i++) await send(catering(), '203.0.113.9')
    const old = new Date(Date.now() - 61 * 60 * 1000).toISOString()
    await payload.db.updateMany({
      collection: 'enquiries',
      where: {},
      data: { createdAt: old },
    })
    await send(catering(), '203.0.113.9')
  })

  it('REQ-072: only a one-way fingerprint of the connection is stored', async () => {
    const e = await send(catering(), '203.0.113.9')
    const [raw] = (
      await payload.db.find({
        collection: 'enquiries',
        where: { id: { equals: e.id } },
      })
    ).docs as unknown as { source: string }[]
    expect(raw.source).toBe(fingerprint('203.0.113.9'))
    expect(raw.source).not.toContain('203.0.113.9')
  })

  it('REQ-072: signed-in users are not limited', async () => {
    for (let i = 0; i <= ENQUIRIES_PER_HOUR; i++) {
      await payload.create({
        collection: 'enquiries',
        data: catering() as RequiredDataFromCollectionSlug<'enquiries'>,
        ...as(editor),
      })
    }
  })
})

describe('REQ-091: the server’s enquiry messages are editable words', () => {
  const wording = (words: Record<string, string>) =>
    payload.updateGlobal({
      slug: 'home-page',
      data: {
        ...structuredClone(V14_HOME_PAGE),
        sections: withBlock('enquiry', { words }),
      } as never,
    })

  it('REQ-091: the mobile, date and occasion messages use the editors’ wording', async () => {
    await wording({
      mobileInvalid: 'Custom: mobile',
      dateTooEarly: 'Custom: too early',
      occasionMissing: 'Custom: occasion',
    })
    try {
      expect(await fieldError(send(catering({ mobile: '12345' })))).toContain('Custom: mobile')
      expect(await fieldError(send(catering({ eventDate: day(-3) })))).toContain(
        'Custom: too early',
      )
      expect(await fieldError(send(catering({ cateringOccasion: null })))).toContain(
        'Custom: occasion',
      )
    } finally {
      await wording({})
    }
  })
})

describe('REQ-093: no form on the page, no enquiries from visitors', () => {
  it('REQ-093: with the form switched off, a visitor is turned away in the editors’ words', async () => {
    await setPage(withBlock('enquiry', { show: false, words: { formOff: 'Custom: closed' } }))
    const error = await send(catering()).then(
      () => null,
      (e: { status?: number; message?: string }) => e,
    )
    expect(error?.status).toBe(403)
    expect(error?.message).toBe('Custom: closed')
  })

  it('REQ-093: with no form block at all, a visitor is turned away too', async () => {
    await setPage(V14_HOME_PAGE.sections!.filter((b) => b.blockType !== 'enquiry'))
    await expect(send(catering())).rejects.toThrow(PAGE_WORDS.enquiry.formOff)
  })

  it('REQ-093: staff can still log an enquiry by hand, and the form switched back on takes them again', async () => {
    await setPage(withBlock('enquiry', { show: false }))
    await payload.create({
      collection: 'enquiries',
      data: catering() as RequiredDataFromCollectionSlug<'enquiries'>,
      ...as(editor),
    })
    await setPage(withBlock('enquiry', { show: true }))
    expect((await send(banquet())).status).toBe('new')
  })
})
