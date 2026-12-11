import { Carousel } from '../components/Carousel'
import { EventVideo } from '../components/EventVideo'
import type { EventsBlock, Media } from '@/payload-types'

import { media, type Site } from '../data'
import { CardPhoto } from './Dishes'

/** A column's short facts, like "Menus: Set and custom menus" (REQ-096 U3: both columns). */
function Facts({
  facts,
}: {
  facts?: { id?: string | null; label: string; value: string }[] | null
}) {
  if (!facts?.length) return null
  return (
    <ul className="facts">
      {facts.map((fact) => (
        <li key={fact.id}>
          <span className="facts-k">{fact.label}</span>
          <span>{fact.value}</span>
        </li>
      ))}
    </ul>
  )
}

/**
 * Catering & Banquets (REQ-062, REQ-090): the two columns, the event videos, then the
 * event photos. The enquiry form is its own block (Q173a).
 */
export function Events({ site, block }: { site: Site; block: EventsBlock }) {
  const section = block
  const id = block.anchor
  if (!section?.heading) return null
  const words = section.words
  const shared = site.page.shared!
  // REQ-114: the section's own videos and photos
  const photos = (section.photos ?? []).map((p) => media(p)).filter((p): p is Media => Boolean(p))
  const playable = (section.videos ?? []).flatMap((v) => {
    const file = media(v.video)
    return file ? [{ id: `${id}-${v.id}`, title: v.title, file, poster: media(v.poster) }] : []
  })

  return (
    <section className="events ev" id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <header className="ev-head" data-lines>
          <p className="label">{section.label}</p>
          <h2 id={`${id}-title`} className="h2">
            {section.heading}
          </h2>
        </header>
        <div className="ev-cols" data-lines>
          <div className="ev-col">
            <h3 className="ev-h">{section.catering.heading}</h3>
            <p className="lead">{section.catering.text}</p>
            <Facts facts={section.catering.facts} />
          </div>
          <div className="ev-col">
            <h3 className="ev-h">{section.banquets.heading}</h3>
            <p className="lead">{section.banquets.text}</p>
            <Facts facts={section.banquets.facts} />
          </div>
        </div>
        {playable.length > 0 && (
          <Carousel
            name={words.videosName}
            item={words.videoItem}
            words={shared}
            wrapClass="rv-wrap--wide cx-vids"
            trackClass="rv-track--vids"
            trackId={`${id}-videos`}
            trackFocusable={false}
          >
            {playable.map((v) => (
              <li key={v.id} className="rv-card cx-slide--evv">
                <EventVideo
                  id={v.id}
                  title={v.title}
                  src={v.file.url!}
                  poster={v.poster?.url ?? undefined}
                  label={`${v.title}, ${words.withSound}`}
                  hint={words.playForSound}
                  playLabel={shared.playVideo}
                />
              </li>
            ))}
          </Carousel>
        )}
        {photos.length > 0 && (
          <>
            <h3 className="ev-sub">{section.photosHeading}</h3>
            <Carousel
              name={words.photosName}
              item={words.photoItem}
              words={shared}
              wrapClass="rv-wrap--wide"
              trackClass="rv-track--media r45"
              trackId={`${id}-track`}
            >
              {photos.map((photo) => (
                <li key={photo.id} className="rv-card cx-slide">
                  <CardPhoto file={photo} sizes="(max-width: 720px) 78vw, 400px" />
                </li>
              ))}
            </Carousel>
          </>
        )}
      </div>
    </section>
  )
}
