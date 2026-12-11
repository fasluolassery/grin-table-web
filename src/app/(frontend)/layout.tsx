import type { Metadata, Viewport } from 'next'
import { headers } from 'next/headers'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'

import { ActionBar } from '@/site/components/ActionBar'
import { Footer } from '@/site/components/Footer'
import { FrameWords } from '@/site/components/FrameWords'
import { Header } from '@/site/components/Header'
import { PageMotion } from '@/site/components/PageMotion'
import { PreviewRefresh } from '@/site/components/PreviewRefresh'
import { Veil } from '@/site/components/Veil'
import { getPrivacy, getSite, media } from '@/site/data'
import { heroLook, shown } from '@/lib/blocks'
import { earlyScript } from '@/site/earlyScript'
import { hoursLines, telLink } from '@/site/format'
import { baseFor, canIndex, requestHost, shareImages } from '@/lib/seo'
import { jsonLd, structuredData } from '@/lib/structuredData'
import { isPreview } from '@/site/preview'
import { BAR_COLOUR } from '@/site/theme'

// ADR-0060 Q136a: Jafer's v15 styles, one file per section, in this order.
import './styles/tokens.css'
import './styles/motion.css' // REQ-119: every speed, curve and distance
import './styles/base.css'
import './styles/veil.css'
import './styles/header.css'
import './styles/carousel.css'
import './styles/hero.css'
import './styles/dishes.css'
import './styles/restaurant.css'
import './styles/events.css'
import './styles/enquiry.css'
import './styles/team.css'
import './styles/careers.css'
import './styles/big-photo.css'
import './styles/footer.css'
import './styles/action-bar.css'
import './styles/status.css'
import './styles/privacy.css'
import './styles/polish.css'
import './styles/enter.css' // REQ-122

// REQ-086 (Q141a): the exact files v15 gets from Google (see fonts/README.md), served by the site.
const text = localFont({
  src: './fonts/albert-sans-latin.woff2',
  weight: '400 600',
  variable: '--font-albert',
})
const display = localFont({
  src: './fonts/marcellus-latin.woff2',
  weight: '400',
  variable: '--font-marcellus',
})

/** REQ-096 Q200: the phone browser's bar matches the top of the page (REQ-104: a green hero). */
export async function generateViewport(): Promise<Viewport> {
  const { page } = await getSite()
  return {
    themeColor: heroLook(page.hero).green && shown(page.hero) ? BAR_COLOUR.hero : BAR_COLOUR.page,
  }
}

/** REQ-089: the title, description and link preview from Search & sharing. */
export async function generateMetadata(): Promise<Metadata> {
  const { page, details } = await getSite()
  const seo = page.seo
  // REQ-099 (Q223a): indexed only on the real address, and never in preview.
  const host = requestHost(await headers())
  const index = canIndex(host) && !(await isPreview())
  const base = baseFor(host)
  const share = media(seo?.shareImage)
  const emblem = media(details.logo?.emblem)
  return {
    metadataBase: base,
    alternates: { canonical: '/' },
    robots: { index, follow: index },
    title: seo?.title,
    description: seo?.description,
    openGraph: {
      title: seo?.shareTitle || seo?.title,
      description: seo?.shareDescription || seo?.description || undefined,
      type: 'website',
      url: '/',
      siteName: details.companyName || undefined,
      // REQ-106 (Q220a): the share image, or else the branded card made from the CMS.
      images: shareImages(share, page.hero?.headline ?? ''),
    },
    twitter: { card: 'summary_large_image' },
    icons: emblem ? [{ url: emblem.url! }] : undefined,
  }
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const site = await getSite()
  const preview = await isPreview() // REQ-098
  const { header, details, page } = site
  const words = page.shared!
  const emblem = media(details.logo?.emblem)
  const image = (value: unknown) => {
    const m = media(value)
    return m ? { url: m.url!, alt: m.alt } : null
  }
  const phone = details.phones?.[0]
  // REQ-105: what search engines read about the restaurant, from the CMS only.
  const base = baseFor(requestHost(await headers()))
  const absolute = (value: unknown) => {
    const m = media(value)
    return m?.url && m.mimeType?.startsWith('image/') ? new URL(m.url, base).href : null
  }
  const seo = page.seo
  const graph = structuredData({
    details,
    base,
    logo: absolute(details.logo?.onLight),
    image: absolute(seo?.shareImage) ?? absolute(page.hero?.still) ?? absolute(page.hero?.media),
  })

  return (
    <html lang="en-IN" className={`${text.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: earlyScript(Boolean(emblem)) }} />
        {graph.length > 0 && (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
        )}
      </head>
      <body>
        {preview && <PreviewRefresh />}
        <a className="skip-link" href="#main">
          {words.skipLink}
        </a>
        {emblem && <Veil emblem={emblem} />}
        <Header
          links={(header.links ?? []).map(({ label, link }) => ({ label, link }))}
          button={header.buttons?.[0] ?? null}
          logo={image(details.logo?.onLight)}
          compactOnDark={image(details.logo?.compactOnDark)}
          compactOnLight={image(details.logo?.compactOnLight)}
          words={words}
          contact={{
            hoursTitle: words.footerHours,
            hours: hoursLines(details, words, words.midnight),
            call: phone ? { label: words.call, href: telLink(phone), text: phone } : null,
            directions: details.mapUrl
              ? { label: words.getDirections, href: details.mapUrl }
              : null,
          }}
          overHero={heroLook(page.hero).headerOver}
          // REQ-104: over a plain hero there is no photo to darken.
          scrim={heroLook(page.hero).photo}
          barColour={
            heroLook(page.hero).green && shown(page.hero) ? BAR_COLOUR.hero : BAR_COLOUR.page
          }
        />
        <div className="header-spacer" aria-hidden="true" />
        <main id="main">
          <FrameWords
            value={{
              words: {
                errorTitle: words.errorTitle,
                errorText: words.errorText,
                tryAgain: words.tryAgain,
                backHome: words.backHome,
              },
              emblem: image(details.logo?.emblem),
            }}
          >
            {children}
          </FrameWords>
        </main>
        <Footer site={site} privacy={Boolean(await getPrivacy())} />
        <ActionBar
          label={words.quickActions}
          directions={details.mapUrl ? { label: words.directions, href: details.mapUrl } : null}
          call={phone ? { label: words.call, href: telLink(phone) } : null}
        />
        <PageMotion />
      </body>
    </html>
  )
}
