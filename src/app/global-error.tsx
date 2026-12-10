'use client'

import { PAGE_WORDS } from '@/globals/pageWordsText'

/**
 * REQ-100 (Q239a): if the page frame itself fails (for example, the database is down), a
 * stand-alone page in the brand colours. It can't read the CMS, so it uses the words each
 * field starts with. The colours are v15's tokens (styles/tokens.css): jungle, peach, ivory.
 */
const words = PAGE_WORDS.shared
const button = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
  minHeight: 48,
  padding: '0 24px',
  font: '600 15px/1.4 "Helvetica Neue", Arial, sans-serif',
  letterSpacing: '0.02em',
  textDecoration: 'none',
  cursor: 'pointer',
  border: '1.5px solid #ffd18b',
} as const

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en-IN">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#004547',
          color: '#fbf6ec',
          font: '400 16px/1.65 "Helvetica Neue", Arial, sans-serif',
          textAlign: 'center',
        }}
      >
        <title>{words.errorTitle}</title>
        <main style={{ padding: 24, maxWidth: 560 }}>
          <h1
            style={{
              margin: '0 0 12px',
              color: '#ffd18b',
              font: '400 clamp(2rem, 1.35rem + 2.3vw, 3.5rem)/1.12 Georgia, serif',
            }}
          >
            {words.errorTitle}
          </h1>
          <p style={{ margin: '0 0 28px' }}>{words.errorText}</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={reset}
              style={{ ...button, background: '#ffd18b', color: '#002224' }}
            >
              {words.tryAgain}
            </button>
            {/* A full load: the frame that failed is built again from the start. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" style={{ ...button, background: 'transparent', color: '#ffd18b' }}>
              {words.backHome}
            </a>
          </div>
        </main>
      </body>
    </html>
  )
}
