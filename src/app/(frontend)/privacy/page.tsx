import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PRIVACY_PATH } from '@/lib/seo'
import { paragraphs } from '@/lib/text'
import { getPrivacy } from '@/site/data'

/** REQ-102: the tab title, search summary and own address of the privacy page. */
export async function generateMetadata(): Promise<Metadata> {
  const page = await getPrivacy()
  if (!page) return {}
  return {
    title: page.title,
    description: page.summary || undefined,
    alternates: { canonical: PRIVACY_PATH },
  }
}

/**
 * REQ-102 (Q245a, Q248a): the privacy page, inside the site's header and footer. Each part is
 * a heading and its text; a blank line in the text starts a new paragraph. Until the page is
 * published, this address answers 404.
 */
export default async function Privacy() {
  const page = await getPrivacy()
  if (!page) notFound()
  return (
    <article className="privacy">
      <div className="wrap privacy-inner">
        <h1 className="privacy-title">{page.title}</h1>
        {page.summary && <p className="privacy-summary">{page.summary}</p>}
        {page.parts!.map((part) => (
          <section key={part.id} className="privacy-part">
            <h2 className="privacy-h">{part.heading}</h2>
            {paragraphs(part.text).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
        ))}
      </div>
    </article>
  )
}
