import { describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { LINK_CHECK } from '@/fields/validators'
import { FILLED_FROM, linkProblem, linkTargets } from '@/lib/linkCheck'
import type { Field } from 'payload'

const targets = linkTargets(
  {
    hero: { show: true },
    sections: [
      { anchor: 'dishes', show: true },
      { anchor: 'team', show: false },
      { anchor: null, show: true }, // REQ-104: a big photo may have no link name
    ],
  },
  { title: null, parts: [] },
)
const live = { ...targets, privacyLive: true }

describe('REQ-103: the CMS warns about links that won’t work (Q249a)', () => {
  it('REQ-103: a link to a shown section, the home page or the top is fine', () => {
    for (const ok of ['/#dishes', '#dishes', '/', '/#top', '  /#dishes  ', '/?x=1#dishes'])
      expect(linkProblem(ok, targets), ok).toBeNull()
  })

  it('REQ-103: outside links and phone links are not checked', () => {
    for (const other of ['https://www.instagram.com/x', 'tel:+919526448899', '', null, undefined])
      expect(linkProblem(other, targets)).toBeNull()
  })

  it('REQ-103: a section that doesn’t exist is named, with what to check', () => {
    expect(linkProblem('/#menu', targets)).toMatch(/No section has the link name “menu”/)
  })

  it('REQ-103: a switched-off section says the link is left out until it is shown', () => {
    expect(linkProblem('/#team', targets)).toMatch(/“team” is switched off/)
  })

  it('REQ-103: the hero switched off makes /#top a warning too', () => {
    const noHero = linkTargets({ hero: { show: false }, sections: [] }, {})
    expect(linkProblem('/#top', noHero)).toMatch(/switched off/)
  })

  it('REQ-103: the privacy page warns until it is published', () => {
    expect(linkProblem('/privacy', targets)).toMatch(/isn’t published yet/)
    expect(linkProblem('/privacy', live)).toBeNull()
    expect(
      linkTargets({}, { title: 'Privacy', parts: [{ heading: 'a', text: 'b' }] }).privacyLive,
    ).toBe(true)
  })

  it('REQ-103: any other address on this site has no page', () => {
    expect(linkProblem('/careers', live)).toMatch(/There’s no page at \/careers/)
    expect(linkProblem('/menu#dishes', live)).toMatch(/no page at \/menu/)
  })
})

/** Every text field, at any depth, with where it sits. */
function textFields(fields: Field[], at: string): { at: string; field: Field }[] {
  return fields.flatMap((f) => {
    const name = 'name' in f && f.name ? `${at}.${f.name}` : at
    const own = f.type === 'text' ? [{ at: name, field: f }] : []
    const inner =
      'fields' in f && Array.isArray(f.fields)
        ? textFields(f.fields as Field[], name)
        : 'tabs' in f
          ? f.tabs.flatMap((t) => textFields(t.fields, name))
          : 'blocks' in f
            ? f.blocks.flatMap((b) => textFields(b.fields, `${name}.${b.slug}`))
            : []
    return [...own, ...inner]
  })
}

describe('REQ-103: where the warning shows (Q250a, Q251a)', () => {
  it('REQ-103: every field that takes a link on this site shows the warning', async () => {
    const c = await config
    const all = [
      ...c.globals.flatMap((g) => textFields(g.fields, g.slug)),
      ...c.collections.flatMap((col) => textFields(col.fields, col.slug)),
    ]
    const linkFields = all.filter(
      ({ field }) => 'validate' in field && field.validate?.name === 'siteLink',
    )
    const where = linkFields.map((l) => l.at)
    // The header's links and button, the hero's buttons and the careers block's buttons.
    expect(where).toEqual(
      expect.arrayContaining([
        'header.links.link',
        'header.buttons.link',
        'home-page.buttons.link', // the hero's buttons (its tab adds no name)
        'home-page.sections.careers.buttons.link',
      ]),
    )
    for (const { at, field } of linkFields) {
      const after = (field as { admin?: { components?: { afterInput?: unknown[] } } }).admin
        ?.components?.afterInput
      expect(after, at).toContain(LINK_CHECK)
    }
  })
})

describe('REQ-103: a section with nothing to show (Q252a)', () => {
  const home = {
    hero: { show: true },
    sections: [
      { anchor: 'dishes', show: true, blockType: 'dishes' },
      { anchor: 'team', show: true, blockType: 'team' },
      { anchor: 'careers', show: true, blockType: 'careers' },
    ],
  }

  it('REQ-103: team with nothing published: the link goes nowhere, and says where to publish', () => {
    const t = linkTargets(home, {}, { team: 0 })
    expect(linkProblem('/#team', t)).toMatch(
      /no published team members.*Publish one in Team Members\./,
    )
    expect(linkProblem('/#careers', t)).toBeNull()
  })

  it('REQ-112: the dishes section with no dishes of its own: the link goes nowhere', () => {
    expect(linkProblem('/#dishes', linkTargets(home, {}))).toMatch(
      /no dishes yet.*this section’s Dishes list/,
    )
    const filled = {
      ...home,
      sections: [{ anchor: 'dishes', show: true, blockType: 'dishes', dishes: [{ name: 'x' }] }],
    }
    expect(linkProblem('/#dishes', linkTargets(filled, {}))).toBeNull()
  })

  it('REQ-103: with one published, or counts unknown, no warning', () => {
    expect(linkProblem('/#team', linkTargets(home, {}, { team: 3 }))).toBeNull()
    expect(linkProblem('/#team', linkTargets(home, {}))).toBeNull()
  })

  it('REQ-103: the lists named are the ones the sections draw from', async () => {
    const { readFileSync } = await import('node:fs')
    for (const [block, { collection }] of Object.entries(FILLED_FROM)) {
      const file = { team: 'Team' }[block]
      const source = readFileSync(`src/site/sections/${file}.tsx`, 'utf8')
      expect(source, block).toContain(`getPublished('${collection}')`)
    }
  })
})
