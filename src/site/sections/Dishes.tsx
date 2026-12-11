import type { DishesBlock, Media } from '@/payload-types'

import { Carousel } from '../components/Carousel'
import { media, type Site } from '../data'
import { focusOf, srcSet } from '../images'

/** A 4:5 card photo, cropped around the focus point set on it (REQ-065). */
/** Q271a: always below the first screen, so it loads as the visitor nears it. */
export function CardPhoto({ file, sizes }: { file: Media; sizes: string }) {
  return (
    <img
      className="photo"
      // REQ-096 Q203: the early script marks it "is-in" once loaded, before React runs.
      suppressHydrationWarning
      src={file.sizes?.w560?.url ?? file.url!}
      srcSet={srcSet(file)}
      sizes={sizes}
      width={file.width ?? undefined}
      height={file.height ?? undefined}
      alt={file.alt}
      loading="lazy"
      decoding="async"
      style={{ objectPosition: focusOf(file) }}
    />
  )
}

/**
 * 2. Signature dishes (REQ-064, REQ-065): the heading and a carousel of dish photos, from the
 * section's own Dishes list (REQ-112).
 */
export function Dishes({ site, block }: { site: Site; block: DishesBlock }) {
  const section = block
  const id = block.anchor
  const dishes = (block.dishes ?? [])
    .map((dish) => media(dish.photo))
    .filter((photo): photo is Media => Boolean(photo))
  if (!section?.heading || dishes.length === 0) return null
  return (
    <section className="dishes dx" id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <header className="section-head section-head--center" data-lines>
          <p className="label">{section.label}</p>
          <h2 id={`${id}-title`} className="h2">
            {section.heading}
          </h2>
        </header>
        <Carousel
          name={section.heading}
          item={section.words!.item}
          words={site.page.shared!}
          wrapClass="rv-wrap--wide"
          trackClass="rv-track--media r45"
          trackId={`${id}-track`}
        >
          {dishes.map((photo) => (
            <li key={photo.id} className="rv-card cx-slide">
              <CardPhoto file={photo} sizes="(max-width: 720px) 82vw, 440px" />
            </li>
          ))}
        </Carousel>
      </div>
    </section>
  )
}
