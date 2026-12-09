import { revalidatePath } from 'next/cache'
import type { CollectionConfig, GlobalConfig } from 'payload'

/**
 * REQ-084 (ADR-0060 Q139a): the public page is built ahead of time; any change to what it
 * shows rebuilds it on the next visit. Outside the web server (one-off commands, tests)
 * there is no page to rebuild, so nothing happens.
 */
const refresh = () => {
  try {
    revalidatePath('/', 'layout')
  } catch {
    // not running inside Next.js
  }
}

/** Collections the page never shows. */
const NOT_SHOWN = new Set(['users', 'enquiries'])

export const refreshSiteOnChange = (collection: CollectionConfig): CollectionConfig =>
  NOT_SHOWN.has(collection.slug)
    ? collection
    : {
        ...collection,
        hooks: {
          ...collection.hooks,
          afterChange: [...(collection.hooks?.afterChange ?? []), refresh],
          afterDelete: [...(collection.hooks?.afterDelete ?? []), refresh],
        },
      }

export const refreshSiteOnSave = (global: GlobalConfig): GlobalConfig => ({
  ...global,
  hooks: { ...global.hooks, afterChange: [...(global.hooks?.afterChange ?? []), refresh] },
})
