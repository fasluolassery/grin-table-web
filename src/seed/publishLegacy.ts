import type { Payload } from 'payload'

/**
 * REQ-098: the Home page and Header got drafts (Q214a). Content saved before then has no
 * published/draft mark, so visitors could no longer read it. This marks that content,
 * and only that, as published, once per database. Never someone's unpublished draft.
 */
export const publishLegacyGlobals = async (payload: Payload) => {
  const done: string[] = []
  for (const slug of ['home-page', 'header'] as const) {
    // Read as stored: the usual read fills in "draft" for a missing mark.
    const stored = (await payload.db.findGlobal({ slug, where: {} })) as { _status?: string } | null
    if (!stored || stored._status) continue
    const doc = await payload.findGlobal({ slug, depth: 0 })
    const {
      id: _id,
      createdAt: _c,
      updatedAt: _u,
      globalType: _g,
      ...data
    } = doc as unknown as Record<string, unknown>
    await payload.updateGlobal({ slug, data: { ...data, _status: 'published' } as never, depth: 0 })
    done.push(slug)
  }
  return { published: done }
}
