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
  /** Rich text fields that may hold the item inside the text (an inline image). */
  richText?: string[]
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
}

const idOf = (ref: unknown) =>
  typeof ref === 'object' && ref !== null && 'id' in ref ? (ref as { id: unknown }).id : ref

const at = (doc: unknown, path: string): unknown =>
  path.split('.').reduce<unknown>((value, key) => (value as Record<string, unknown>)?.[key], doc)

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
  if (fields.length) {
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
  if (drafts && fields.length) {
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
  if (use.richText?.length) {
    // Inline images are stored inside the text; look for the id in it.
    const needle = `"${String(id)}"`
    const { docs } = await req.payload.db.find<Record<string, unknown>>({
      collection: use.collection,
      where: {},
      limit: 0,
      pagination: false,
      req,
    })
    for (const doc of docs) {
      if (use.richText.some((f) => JSON.stringify(at(doc, f) ?? '').includes(needle))) {
        ids.add(String(doc.id))
      }
    }
    if (drafts) {
      const { docs: versions } = await req.payload.db.findVersions<Record<string, unknown>>({
        collection: use.collection,
        where: { latest: { equals: true } },
        limit: 0,
        pagination: false,
        req,
      })
      for (const v of versions) {
        if (use.richText.some((f) => JSON.stringify(at(v.version, f) ?? '').includes(needle))) {
          ids.add(String(idOf(v.parent)))
        }
      }
    }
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
    /** The last sentence of the message. Default: "Move them to another <thing> first." */
    advice?: string
  }): CollectionBeforeDeleteHook =>
  async ({ id, req }) => {
    const parts: string[] = []
    let total = 0
    for (const use of usedBy) {
      const count = await usersIn(use, id, req)
      if (count > 0) {
        total += count
        parts.push(`${count} ${count === 1 ? use.one : use.many}`)
      }
    }
    for (const use of usedByGlobals) {
      const doc = await req.payload.findGlobal({
        slug: use.global,
        depth: 0,
        overrideAccess: true,
        req,
      })
      const fields = Array.isArray(use.field) ? use.field : [use.field]
      const rows = use.array ? ((at(doc, use.array) ?? []) as unknown[]) : [doc]
      if (rows.some((row) => fields.some((f) => same(at(row, f), id)))) {
        total += 2 // reads as plural: "Site details use…"
        parts.push(use.label)
      }
    }
    if (parts.length === 0) return
    const who = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0]
    throw new APIError(
      `${who} ${total === 1 ? 'uses' : 'use'} this ${thing}. ${advice ?? `Move them to another ${thing} first.`}`,
      409,
      null,
      true,
    )
  }
