'use client'

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

/**
 * REQ-098 (Q216a): in preview, the page reloads its content each time a draft saves
 * itself, so the panel beside the form follows the typing. A thin bar says it is a preview.
 */
export function PreviewRefresh() {
  const router = useRouter()
  // It draws nothing itself, so reading the address on the client alone is safe.
  const [origin] = useState(() => (typeof window === 'undefined' ? '' : window.location.origin))
  return (
    <>
      {origin && <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={origin} />}
      <p className="preview-bar" role="status">
        Preview: drafts included, not live yet.{' '}
        {/* A route that clears the preview cookie, not a page: it needs a real request. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/preview/exit">Leave preview</a>
      </p>
    </>
  )
}
