import type { Media, RestaurantBlock } from '@/payload-types'

import { Carousel } from '../components/Carousel'
import { LoopVideo } from '../components/LoopVideo'
import { media, type Site } from '../data'
import { handleOf, hoursLines } from '../format'
import { addressLines } from '@/lib/address'
import { CardPhoto } from './Dishes'

/**
 * 3. The Restaurant (REQ-062, REQ-090): intro, Open and Find us facts (from Site details),
 * the kitchen video, the restaurant photos, and a link to the first social account.
 * The Google rating is left out with reviews (Q144a).
 */
export function Restaurant({ site, block }: { site: Site; block: RestaurantBlock }) {
  const { page, details } = site
  const section = block
  const id = block.anchor
  if (!section?.heading) return null
  const words = section.words!
  // REQ-114: the section's own photos
  const photos = (section.photos ?? []).map((p) => media(p)).filter((p): p is Media => Boolean(p))
  const video = media(section.video)
  const still = media(section.still)
  const hours = hoursLines(details, page.shared!, page.shared!.midnight)
  const address = addressLines(details.address).join(', ') || undefined
  const social = details.socialLinks?.[0]

  return (
    <section className="gallery rs" id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <div className="rs-intro rs-intro--v10">
          <div className="rs-intro-main" data-lines>
            <p className="label">{section.label}</p>
            <h2 id={`${id}-title`} className="h2">
              {section.heading}
            </h2>
            <p className="lead">{section.intro}</p>
          </div>
          {(hours.length > 0 || address) && (
            <ul className="facts rs-facts">
              {hours.map((row, i) => (
                <li key={i}>
                  <span className="facts-k">{words.open}</span>
                  <span>
                    {row.days}, {row.times}
                  </span>
                </li>
              ))}
              {address && (
                <li>
                  <span className="facts-k">{words.findUs}</span>
                  <span>{address}</span>
                </li>
              )}
            </ul>
          )}
        </div>
        {(video || photos.length > 0) && (
          <div className="rs-grid" data-cards>
            {video && (
              <LoopVideo
                className="rs-vid"
                src={video.url!}
                poster={still?.url ?? undefined}
                width={video.width ?? undefined}
                height={video.height ?? undefined}
                label={video.alt}
                words={page.shared!}
              />
            )}
            {photos.length > 0 && (
              <Carousel
                name={words.photosName}
                item={words.item}
                words={page.shared!}
                wrapClass="rv-wrap--wide"
                trackClass="rv-track--media r45"
                trackId={`${id}-track`}
              >
                {photos.map((photo) => (
                  <li key={photo.id} className="rv-card cx-slide">
                    <CardPhoto file={photo} sizes="(max-width: 720px) 78vw, 640px" />
                  </li>
                ))}
              </Carousel>
            )}
          </div>
        )}
        {social && (
          <p className="gallery-foot">
            <a className="text-link" href={social.url} rel="noopener noreferrer">
              {words.follow} {handleOf(social.url)} <span aria-hidden="true">↗</span>
            </a>
          </p>
        )}
      </div>
    </section>
  )
}
