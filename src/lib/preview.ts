/**
 * REQ-098 (ADR-0061 S2, Q214a–Q217a): live preview of unpublished changes.
 * Logic values only: the preview route, the sizes the panel offers, and how often
 * drafts save themselves while someone types.
 */
export const PREVIEW_ROUTE = '/preview'

/** Q216a: drafts save themselves about once a second, and the preview follows. */
export const AUTOSAVE_MS = 1000

/** Q215a: the panel's size switch. */
export const PREVIEW_SIZES = [
  { name: 'phone', label: 'Phone', width: 390, height: 844 },
  { name: 'tablet', label: 'Tablet', width: 768, height: 1024 },
  { name: 'laptop', label: 'Laptop', width: 1440, height: 900 },
]

/** Only a path on this site, like "/" or "/#team"; never another site ("//x", "https:"). */
export const safePath = (path: string | null | undefined) =>
  path && path.startsWith('/') && !path.startsWith('//') && !path.startsWith('/\\') ? path : '/'

/** The address that turns preview on, then opens the page. */
export const previewUrl = (path = '/') => `${PREVIEW_ROUTE}?path=${encodeURIComponent(path)}`

/** What a document or global gets: autosaved drafts, the side panel and the Preview button. */
export const withPreviewAt = (path: string) =>
  ({
    versions: { drafts: { autosave: { interval: AUTOSAVE_MS } }, max: 100 },
    admin: {
      livePreview: { url: previewUrl(path), breakpoints: PREVIEW_SIZES },
      preview: () => previewUrl(path),
    },
  }) as const

/** The home page and everything on it. */
export const withPreview = withPreviewAt('/')
