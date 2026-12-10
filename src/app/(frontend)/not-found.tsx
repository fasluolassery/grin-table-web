import { getSite, media } from '@/site/data'
import { StatusPage } from '@/site/components/StatusPage'

/** REQ-100 (Q237a): "page not found", in the brand style, with the words from the CMS. */
export default async function NotFound() {
  const { page, details } = await getSite()
  const words = page.shared!
  const emblem = media(details.logo?.emblem)
  return (
    <StatusPage
      emblem={emblem ? { url: emblem.url!, alt: emblem.alt } : null}
      title={words.notFoundTitle}
      text={words.notFoundText}
    >
      {/* A full load, so the home page's entrance motion starts. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="btn btn-primary" href="/">
        {words.backHome}
      </a>
    </StatusPage>
  )
}
