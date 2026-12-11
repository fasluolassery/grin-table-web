import {
  APIError,
  type CollectionBeforeDeleteHook,
  type CollectionSlug,
  type GlobalSlug,
  type PayloadRequest,
  type Where,
} from 'payload'

type CollectionUse = {
  /** The collection whose items point at this one. */
  collection: CollectionSlug
  /** The field (or fields) holding the reference; dotted paths for arrays and groups. */
  field: string | string[]
  /** For the message: "1 photo" / "2 photos". */
  one: string
  many: string
}

type GlobalUse = {
  /** A settings page whose fields point at this one. */
  global: GlobalSlug
  /** A list (array field) whose rows point at this one, if the reference is inside a list. */
  array?: string
  /** The field holding the reference (in each row, or a dotted path on the page). */
  field: string | string[]
  /** For the message, e.g. "Site details". */
  label: string
  /** Q262a: the label reads as plural ("Site details use…"); otherwise "Home page uses…". */
  plural?: boolean
}

const idOf = (ref: unknown) =>
  typeof ref === 'object' && ref !== null && 'id' in ref ? (ref as { id: unknown }).id : ref

/** A dotted path's value; through a list, the values of every row (REQ-112: dishes.photo). */
const at = (doc: unknown, path: string): unknown =>
  path
    .split('.')
    .reduce<unknown>(
      (value, key) =>
        Array.isArray(value)
          ? value.flatMap((row) => (row as Record<string, unknown>)?.[key] ?? [])
          : (value as Record<string, unknown>)?.[key],
      doc,
    )

const same = (ref: unknown, id: number | string) => {
  const value = idOf(ref)
  return Array.isArray(value)
    ? value.some((v) => String(idOf(v)) === String(id))
    : value !== null && value !== undefined && String(value) === String(id)
}

/** Saved items (drafts included) that point at `id`, by item id. */
const usersIn = async (use: CollectionUse, id: number | string, req: PayloadRequest) => {
  const fields = Array.isArray(use.field) ? use.field : [use.field]
  const where: Where = { or: fields.map((f) => ({ [f]: { equals: id } })) }
  const ids = new Set<string>()
  {
    const { docs } = await req.payload.db.find<{ id: number | string }>({
      collection: use.collection,
      where,
      limit: 0,
      pagination: false,
      req,
    })
    docs.forEach((d) => ids.add(String(d.id)))
  }
  const drafts = Boolean(req.payload.collections[use.collection].config.versions?.drafts)
  if (drafts) {
    // The newest draft can use it even when the live copy doesn't.
    const { docs } = await req.payload.db.findVersions<Record<string, unknown>>({
      collection: use.collection,
      where: {
        and: [
          { latest: { equals: true } },
          { or: fields.map((f) => ({ [`version.${f}`]: { equals: id } })) },
        ],
      },
      limit: 0,
      pagination: false,
      req,
    })
    docs.forEach((v) => ids.add(String(idOf(v.parent))))
  }
  return ids.size
}

/**
 * An item that others still use can't be deleted (REQ-024, REQ-038, REQ-043, REQ-054).
 * Counts saved items, drafts included, and says who uses it.
 */
export const blockDeleteWhenUsed =
  ({
    thing,
    usedBy = [],
    usedByGlobals = [],
    advice,
  }: {
    /** What is being deleted, for the message: "category", "team"… */
    thing: string
    usedBy?: CollectionUse[]
    usedByGlobals?: GlobalUse[]
    /**
     * The last sentence of the message; `one` is true when a single item or page uses it (Q263a).
     * Default: "Move them to another <thing> first."
     */
    advice?: string | ((one: boolean) => string)
  }): CollectionBeforeDeleteHook =>
  async ({ id, req }) => {
    const parts: string[] = []
    let severalItems = false // e.g. "2 social platforms"
    let pluralLabel = false // e.g. "Site details"
    for (const use of usedBy) {
      const count = await usersIn(use, id, req)
      if (count > 0) {
        if (count > 1) severalItems = true
        parts.push(`${count} ${count === 1 ? use.one : use.many}`)
      }
    }
    for (const use of usedByGlobals) {
      const read = (draft: boolean) =>
        req.payload.findGlobal({ slug: use.global, depth: 0, draft, overrideAccess: true, req })
      // The live page, and its newest draft, which can use it when the live page doesn't.
      const hasDrafts = Boolean(
        req.payload.globals.config.find((g) => g.slug === use.global)?.versions?.drafts,
      )
      const docs = hasDrafts ? [await read(false), await read(true)] : [await read(false)]
      const fields = Array.isArray(use.field) ? use.field : [use.field]
      const rows = docs.flatMap((doc) =>
        use.array ? ((at(doc, use.array) ?? []) as unknown[]) : [doc],
      )
      if (rows.some((row) => fields.some((f) => same(at(row, f), id)))) {
        if (use.plural) pluralLabel = true
        if (!parts.includes(use.label)) parts.push(use.label) // one global, named once
      }
    }
    if (parts.length === 0) return
    const who = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0]
    const one = parts.length === 1 && !severalItems // Q263a: one item or page uses it
    const single = one && !pluralLabel // Q262a: "Home page uses", "Site details use"
    const last =
      typeof advice === 'function'
        ? advice(one)
        : (advice ?? `Move them to another ${thing} first.`)
    throw new APIError(`${who} ${single ? 'uses' : 'use'} this ${thing}. ${last}`, 409, null, true)
  }
