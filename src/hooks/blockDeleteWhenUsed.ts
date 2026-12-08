import {
  APIError,
  type CollectionBeforeDeleteHook,
  type CollectionSlug,
  type GlobalSlug,
} from 'payload'

type CollectionUse = {
  /** The collection whose items point at this one. */
  collection: CollectionSlug
  /** The field holding the reference; a dotted path for arrays, e.g. "links.platform". */
  field: string
  /** For the message: "1 photo" / "2 photos". */
  one: string
  many: string
}

type GlobalUse = {
  /** A settings page with a list (array field) whose rows point at this one. */
  global: GlobalSlug
  array: string
  field: string
  /** For the message, e.g. "Site details". */
  label: string
}

const idOf = (ref: unknown) =>
  typeof ref === 'object' && ref !== null && 'id' in ref ? (ref as { id: unknown }).id : ref

/**
 * An item that others still use can't be deleted (REQ-024, REQ-038, REQ-043).
 * Counts saved items, drafts included, and says who uses it.
 */
export const blockDeleteWhenUsed =
  ({
    thing,
    usedBy = [],
    usedByGlobals = [],
  }: {
    /** What is being deleted, for the message: "category", "team"… */
    thing: string
    usedBy?: CollectionUse[]
    usedByGlobals?: GlobalUse[]
  }): CollectionBeforeDeleteHook =>
  async ({ id, req }) => {
    const parts: string[] = []
    let total = 0
    for (const use of usedBy) {
      const { totalDocs } = await req.payload.count({
        collection: use.collection,
        where: { [use.field]: { equals: id } },
        overrideAccess: true,
        req,
      })
      if (totalDocs > 0) {
        total += totalDocs
        parts.push(`${totalDocs} ${totalDocs === 1 ? use.one : use.many}`)
      }
    }
    for (const use of usedByGlobals) {
      const doc = (await req.payload.findGlobal({
        slug: use.global,
        depth: 0,
        overrideAccess: true,
        req,
      })) as unknown as Record<string, unknown>
      const rows = (doc[use.array] ?? []) as Record<string, unknown>[]
      if (rows.some((row) => String(idOf(row[use.field])) === String(id))) {
        total += 2 // reads as plural: "Site details use…"
        parts.push(use.label)
      }
    }
    if (parts.length === 0) return
    const who = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0]
    throw new APIError(
      `${who} ${total === 1 ? 'uses' : 'use'} this ${thing}. Move them to another ${thing} first.`,
      409,
      null,
      true,
    )
  }
