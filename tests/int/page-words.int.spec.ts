/**
 * The page's built-in words (ADR-0060): REQ-081.
 */
import config from '@/payload.config'
import { PAGE_WORDS, type WordSection } from '@/globals/pageWords'
import type { HomePage } from '@/payload-types'
import { V14_HOME_PAGE } from '@/seed/homePage'
import { blockOf } from '@/lib/blocks'
import { getPayload, type Field, type Payload } from 'payload'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

/** v15's section blocks, with one block's fields changed. */
const withBlock = (type: string, changes: object) =>
  structuredClone(V14_HOME_PAGE.sections).map((b) =>
    b.blockType === type ? { ...b, ...changes } : b,
  )

/** REQ-097: a section block of one kind, from a page or from v15's words. */
const of = <B extends { blockType: string }, T extends B['blockType']>(
  p: { sections?: B[] | null },
  type: T,
) => blockOf(p, type)!

let payload: Payload

type Words = Record<string, string>
const wordsOf = (page: HomePage, section: WordSection): Words =>
  (section === 'shared' ? page.shared : blockOf(page, section)?.words) as Words

const save = (data: object) =>
  payload.updateGlobal({
    slug: 'home-page',
    data: { ...structuredClone(V14_HOME_PAGE), ...data, _status: 'published' } as Partial<HomePage>,
  })

const fieldError = async (attempt: Promise<unknown>) => {
  const error = await attempt.then(
    () => null,
    (e: { data?: { errors?: { message: string }[] } }) => e,
  )
  expect(error, 'the save should fail').not.toBeNull()
  return error?.data?.errors?.map((e) => e.message).join(' ') ?? ''
}

/** Finds a named field anywhere under the Home page fields. */
const findField = (fields: Field[], path: string[]): Field | undefined => {
  for (const field of fields) {
    if ('name' in field && field.name === path[0]) {
      if (path.length === 1) return field
      if ('fields' in field) return findField(field.fields, path.slice(1))
      if (field.type === 'blocks') {
        const block = field.blocks.find((b) => b.slug === path[1])
        return block && findField(block.fields, path.slice(2))
      }
    }
    if (field.type === 'tabs') {
      for (const tab of field.tabs) {
        if ('name' in tab && tab.name === path[0]) {
          const found = path.length === 1 ? undefined : findField(tab.fields, path.slice(1))
          if (found) return found
        }
        if (!('name' in tab)) {
          const found = findField(tab.fields, path)
          if (found) return found
        }
      }
    }
    if ((field.type === 'collapsible' || field.type === 'row') && 'fields' in field) {
      const found = findField(field.fields, path)
      if (found) return found
    }
  }
  return undefined
}

beforeAll(async () => {
  payload = await getPayload({ config: await config })
})

beforeEach(async () => {
  await payload.db.deleteVersions({ globalSlug: 'home-page', where: {} })
  const { globals } = payload.db as unknown as {
    globals: { deleteMany: (q: object) => Promise<unknown> }
  }
  await globals.deleteMany({ globalType: 'home-page' })
})

describe('REQ-081: the page’s built-in words are editable', () => {
  it('REQ-081: each word sits with its section (shared ones in Shared words), required and limited', () => {
    const fields = payload.globals.config.find((g) => g.slug === 'home-page')!.fields
    for (const [section, words] of Object.entries(PAGE_WORDS)) {
      for (const name of Object.keys(words)) {
        const path = section === 'shared' ? [section, name] : ['sections', section, 'words', name]
        const field = findField(fields, path)
        expect(field, path.join('.')).toBeDefined()
        expect(field && 'required' in field && field.required, path.join('.')).toBe(true)
        expect(field && 'maxLength' in field && field.maxLength, path.join('.')).toBeGreaterThan(0)
      }
    }
  })

  it('REQ-081: a page that was never saved, or saved before the words existed, reads v15’s wording', async () => {
    const fresh = await payload.findGlobal({ slug: 'home-page' })
    expect(fresh.shared).toMatchObject(PAGE_WORDS.shared)
    await save({}) // a save without the words fills them in, in every section block
    const saved = await payload.findGlobal({ slug: 'home-page' })
    for (const section of Object.keys(PAGE_WORDS) as WordSection[]) {
      expect(wordsOf(saved, section), section).toMatchObject(PAGE_WORDS[section])
    }
  })

  it('REQ-081: an edited word is kept', async () => {
    await save({
      sections: withBlock('dishes', { words: { item: 'Plate' } }),
      shared: { ...PAGE_WORDS.shared, next: 'Onward' },
    })
    const page = await payload.findGlobal({ slug: 'home-page' })
    expect(of(page, 'dishes').words?.item).toBe('Plate')
    expect(page.shared?.next).toBe('Onward')
    expect(page.shared?.previous).toBe('Previous')
  })

  it('REQ-081: an empty or too-long word is refused', async () => {
    expect(await fieldError(save({ shared: { ...PAGE_WORDS.shared, next: '' } }))).toMatch(
      /required/i,
    )
    expect(
      await fieldError(save({ shared: { ...PAGE_WORDS.shared, next: 'x'.repeat(200) } })),
    ).toMatch(/shorter than/i)
  })

  it('REQ-081: a message must keep its {field} or {count}', async () => {
    const enquiry = (words: object) => ({
      sections: withBlock('enquiry', { words: { ...PAGE_WORDS.enquiry, ...words } }),
    })
    expect(await fieldError(save(enquiry({ missing: 'Please fill this in.' })))).toBe(
      'Keep {field}: the page fills it in.',
    )
    expect(await fieldError(save(enquiry({ checkMany: 'Please check the fields.' })))).toBe(
      'Keep {count}: the page fills it in.',
    )
    await save(enquiry({ missing: 'We need the {field}.' }))
  })
})
