import type { Media } from '@/payload-types'

import { HeroVideo } from '../components/HeroVideo'
import { media, type Site } from '../data'
import { pageLink } from '../format'
import { isVideo, srcSet } from '../images'

const PHONE = '(max-width: 720px)'
/** On phones the landscape photo fills a tall box, so it is drawn about 1.7 times the screen width. */
const WIDE_SIZES = `${PHONE} 170vw, 100vw`
const WIDE = '(min-width: 721px)'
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
      srcSet={srcSet(file)}
      sizes={sizes}
      width={file.width ?? undefined}
      height={file.height ?? undefined}
      alt={file.alt}
      fetchPriority="high"
      decoding="async"
    />
  )
  return hideOn ? (
    <picture>
      <source media={hideOn} srcSet={BLANK} />
      {img}
    </picture>
  ) : (
    img
  )
}

/** 1. Hero (REQ-061, REQ-075): v15's photo, headline, intro and two buttons. */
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
        <source media={PHONE} srcSet={srcSet(phone) ?? phone.url!} sizes="100vw" />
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

  const first = hero.primaryButton
  const second = hero.secondaryButton
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      {photo && <figure className="hero-photo">{photo}</figure>}
      <div className="wrap hero-inner">
        <h1 className="hero-title" id="hero-title" data-enter>
          {hero.headline}
        </h1>
        <p className="hero-lead" data-enter>
          {hero.intro}
        </p>
        {(first?.label || second?.label) && (
          <div className="hero-actions" data-enter>
            {first?.label && first.link && (
              <a className="btn btn-primary btn-hero" href={pageLink(first.link)} data-hero-cta>
                {first.label}
              </a>
            )}
            {second?.label && second.link && (
              <a className="text-link" href={pageLink(second.link)}>
                {second.label} <span aria-hidden="true">→</span>
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
