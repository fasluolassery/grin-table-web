import type { Media } from '@/payload-types'

import { HeroVideo } from '../components/HeroVideo'
import { heroLook } from '@/lib/blocks'

import { media, type Site } from '../data'
import { SiteButton } from '../components/SiteButton'
import { focusOf, isVideo, srcSet } from '../images'

const PHONE = '(max-width: 720px)'
/** On phones the landscape photo fills a tall box, so it is drawn about 1.7 times the screen width. */
const WIDE_SIZES = `${PHONE} 170vw, 100vw`
const WIDE = '(min-width: 721px)'
/** Q273a (ADR-0063): phones get at most this copy; it has more detail than a phone shows. */
const PHONE_MAX = 1600
/** A 1-pixel blank: where a photo is hidden, the browser loads this instead. */
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='

/** One hero file: a photo, or a video with its still image. */
function HeroFile({
  file,
  still,
  className,
  sizes = WIDE_SIZES,
  hideOn,
}: {
  file: Media
  still: Media | null
  className?: string
  sizes?: string
  /** A media query where this file is hidden, and so not downloaded. */
  hideOn?: string
}) {
  if (isVideo(file)) {
    return (
      <HeroVideo
        className={className}
        src={file.url!}
        poster={still?.url ?? undefined}
        label={file.alt}
        hideOn={hideOn}
      />
    )
  }
  const img = (
    <img
      className={className}
      src={file.url!}
      srcSet={srcSet(file, hideOn === WIDE ? PHONE_MAX : Infinity)}
      sizes={sizes}
      width={file.width ?? undefined}
      height={file.height ?? undefined}
      alt={file.alt}
      fetchPriority="high"
      decoding="async"
      // REQ-096 Q207a: cropped around the focal point set on the photo in the CMS.
      style={{ objectPosition: focusOf(file) }}
    />
  )
  return hideOn ? (
    <picture>
      <source media={hideOn} srcSet={BLANK} />
      {img}
    </picture>
  ) : (
    <picture>
      <source media={PHONE} srcSet={srcSet(file, PHONE_MAX)} sizes={sizes} />
      {img}
    </picture>
  )
}

/** 1. Hero (REQ-061, REQ-075): v15's photo, headline, intro and two buttons; or plain (REQ-104). */
export function Hero({ site }: { site: Site }) {
  const hero = site.page.hero
  if (!hero?.headline) return null
  const main = media(hero.media)
  const phone = media(hero.phoneMedia)
  const still = media(hero.still)
  const phoneStill = media(hero.phoneStill)

  let photo = null
  if (main && phone && !isVideo(main) && !isVideo(phone)) {
    // Two photos: the browser downloads only the one for its screen.
    photo = (
      <picture>
        <source media={PHONE} srcSet={srcSet(phone, PHONE_MAX) ?? phone.url!} sizes="100vw" />
        <HeroFile file={main} still={null} />
      </picture>
    )
  } else if (main && phone) {
    photo = (
      <>
        <HeroFile file={main} still={still} className="hero-wide" hideOn={PHONE} />
        <HeroFile
          file={phone}
          still={phoneStill}
          className="hero-phone"
          sizes="100vw"
          hideOn={WIDE}
        />
      </>
    )
  } else if (main) {
    photo = <HeroFile file={main} still={still} />
  }

  const buttons = hero.buttons ?? []
  // REQ-104 (Q213a): with no photo, the hero is plain on its background.
  const look = heroLook(hero)
  const kind = photo ? '' : ` hero--plain${look.green ? ' hero--green' : ''}`
  return (
    <section className={`hero${kind}`} id="top" aria-labelledby="hero-title">
      {photo && <figure className="hero-photo">{photo}</figure>}
      <div className="wrap hero-inner">
        <h1 className="hero-title" id="hero-title" data-enter>
          {hero.headline}
        </h1>
        <p className="hero-lead" data-enter>
          {hero.intro}
        </p>
        {buttons.length > 0 && (
          <div className="hero-actions" data-enter>
            {buttons.map((button, i) =>
              i === 0 ? (
                // The first button: the phone bar appears once it scrolls away.
                <SiteButton key={button.id} button={button} className="btn-hero" data-hero-cta />
              ) : (
                <SiteButton key={button.id} button={button} className="btn-hero" />
              ),
            )}
          </div>
        )}
      </div>
    </section>
  )
}
