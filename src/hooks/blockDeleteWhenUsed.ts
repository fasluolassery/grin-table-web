import { APIError, type CollectionBeforeDeleteHook, type CollectionSlug } from 'payload'

/**
 * A category that items still use can't be deleted (REQ-024, REQ-038).
 * Counts saved items, drafts included, and says how many use it.
 */
export const blockDeleteWhenUsed =
  ({
    by,
    field,
    one,
    many,
  }: {
    /** The collection whose items point at this one. */
    by: CollectionSlug
    /** The field on those items that holds the reference. */
    field: string
    /** For the message: "1 photo uses…" */
    one: string
    /** For the message: "2 photos use…" */
    many: string
  }): CollectionBeforeDeleteHook =>
  async ({ id, req }) => {
    const { totalDocs } = await req.payload.count({
      collection: by,
      where: { [field]: { equals: id } },
      overrideAccess: true,
      req,
    })
    if (totalDocs > 0) {
      const who = totalDocs === 1 ? `1 ${one} uses` : `${totalDocs} ${many} use`
      throw new APIError(
        `${who} this category. Move them to another category first.`,
        409,
        null,
        true,
      )
    }
  }
