/**
 * The admin starts tidy (ADR-0061 Q164a): REQ-092.
 * Walks the fields of every collection and global, so a new list or group can't start open.
 */
import config from '@/payload.config'
import type { Field } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

let all: { where: string; fields: Field[] }[]

beforeAll(async () => {
  const c = await config
  all = [
    ...c.collections.map((x) => ({ where: x.slug, fields: x.fields })),
    ...(c.globals ?? []).map((x) => ({ where: x.slug, fields: x.fields })),
  ]
})

type Found = { path: string; kind: 'list' | 'group'; closed: boolean; titled?: boolean }

/** Every list and every named group, and whether it starts closed. */
const walk = (fields: Field[], path: string, insideClosed: boolean, out: Found[]) => {
  for (const f of fields) {
    // Fields the admin never shows, such as Payload's own login sessions.
    const admin = (f.admin ?? {}) as { hidden?: boolean; disabled?: boolean }
    if (('hidden' in f && f.hidden) || admin.hidden || admin.disabled) continue
    const here = 'name' in f && f.name ? `${path}.${f.name}` : path
    if (f.type === 'tabs') {
      for (const tab of f.tabs)
        walk(tab.fields, 'name' in tab ? `${path}.${tab.name}` : path, false, out)
    } else if (f.type === 'collapsible') {
      walk(f.fields, path, insideClosed || Boolean(f.admin?.initCollapsed), out)
    } else if (f.type === 'row') {
      walk(f.fields, path, insideClosed, out)
    } else if (f.type === 'group') {
      if ('name' in f && f.name) out.push({ path: here, kind: 'group', closed: insideClosed })
      walk(f.fields, here, insideClosed, out)
    } else if (f.type === 'array') {
      out.push({
        path: here,
        kind: 'list',
        closed: Boolean(f.admin?.initCollapsed),
        titled: Boolean(f.admin?.components?.RowLabel),
      })
      walk(f.fields, here, true, out)
    } else if (f.type === 'blocks') {
      // A block row is titled by its kind, like "Catering & Banquets" (REQ-097).
      out.push({ path: here, kind: 'list', closed: Boolean(f.admin?.initCollapsed), titled: true })
      for (const block of f.blocks) walk(block.fields, `${here}.${block.slug}`, false, out)
    }
  }
}

describe('REQ-092: the admin starts tidy', () => {
  it('REQ-092: every list starts closed, and each row is titled by what it holds', () => {
    const lists = all.flatMap(({ where, fields }) => {
      const out: Found[] = []
      walk(fields, where, false, out)
      return out.filter((f) => f.kind === 'list')
    })
    expect(lists.length).toBeGreaterThan(0)
    expect(lists.filter((l) => !l.closed).map((l) => l.path)).toEqual([])
    expect(lists.filter((l) => !l.titled).map((l) => l.path)).toEqual([])
  })

  it('REQ-092: every group in Home page settings and Site details starts closed', () => {
    const groups = all
      .filter(({ where }) => where === 'home-page' || where === 'site-details')
      .flatMap(({ where, fields }) => {
        const out: Found[] = []
        walk(fields, where, false, out)
        return out.filter((f) => f.kind === 'group')
      })
    expect(groups.length).toBeGreaterThan(0)
    expect(groups.filter((g) => !g.closed).map((g) => g.path)).toEqual([])
  })
})
