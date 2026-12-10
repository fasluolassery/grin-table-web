'use client'

import { useRouter } from 'next/navigation'
import { startTransition } from 'react'

import { StatusPage } from '@/site/components/StatusPage'
import { useFrameWords } from '@/site/components/FrameWords'

/**
 * REQ-100 (Q238a): "something went wrong" when part of the page fails, inside the site's
 * header and footer, with the CMS words the frame handed down.
 */
export default function PageError({ reset }: { error: Error; reset: () => void }) {
  const { words, emblem } = useFrameWords()
  const router = useRouter()
  // A server part that failed is fetched again, not just drawn again.
  const retry = () =>
    startTransition(() => {
      router.refresh()
      reset()
    })
  return (
    <StatusPage emblem={emblem} title={words.errorTitle} text={words.errorText}>
      <button className="btn btn-primary" type="button" onClick={retry}>
        {words.tryAgain}
      </button>
      {/* A full load, so the home page's entrance motion starts. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="btn btn-outline" href="/">
        {words.backHome}
      </a>
    </StatusPage>
  )
}
