import { Carousel } from '../components/Carousel'
import { EnquiryForm } from '../components/EnquiryForm'
import { EventVideo } from '../components/EventVideo'
import { getGalleryPhotos, getList, getPublished, media, type Site } from '../data'
import { telLink } from '../format'
import { CardPhoto } from './Dishes'

/**
 * 4. Catering & Banquets (REQ-062, REQ-090): the two columns, the event videos, then the
 * event photos, then the enquiry form (REQ-087).
 */
export async function Events({ site }: { site: Site }) {
  const section = site.page.events
  if (!section?.heading) return null
  const words = section.words
  const shared = site.page.shared!
  const [videos, photos, guests, cateringOccasions, banquetOccasions] = await Promise.all([
    getPublished('event-videos'),
    getGalleryPhotos(section.galleryCategory),
    getList('guest-ranges'),
    getList('catering-occasions'),
    getList('banquet-occasions'),
  ])
  const enquiry = site.page.enquiry
  const phone = site.location?.phones?.[0]
  const playable = videos.flatMap((v) => {
    const file = media(v.video)
    return file ? [{ id: String(v.id), title: v.title, file, poster: media(v.poster) }] : []
  })

  return (
    <section className="events ev" id="events" aria-labelledby="events-title">
      <div className="wrap">
        <header className="ev-head">
          <p className="label">{section.label}</p>
          <h2 id="events-title" className="h2">
            {section.heading}
          </h2>
        </header>
        <div className="ev-cols">
          <div className="ev-col">
            <h3 className="ev-h">{section.catering.heading}</h3>
            <p className="lead">{section.catering.text}</p>
            {section.catering.facts?.length ? (
              <ul className="facts">
                {section.catering.facts.map((fact) => (
                  <li key={fact.id}>
                    <span className="facts-k">{fact.label}</span>
                    <span>{fact.value}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className="ev-col">
            <h3 className="ev-h">{section.banquets.heading}</h3>
            <p className="lead">{section.banquets.text}</p>
          </div>
        </div>
        {playable.length > 0 && (
          <Carousel
            name={words.videosName}
            item={words.videoItem}
            words={shared}
            wrapClass="rv-wrap--wide cx-vids"
            trackClass="rv-track--vids"
            trackId="events-videos"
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
              trackId="events-track"
            >
              {photos.map((photo) => (
                <li key={photo.id} className="rv-card cx-slide">
                  <CardPhoto file={photo} sizes="(max-width: 720px) 78vw, 400px" />
                </li>
              ))}
            </Carousel>
          </>
        )}
        {enquiry?.heading && (
          <EnquiryForm
            heading={enquiry.heading}
            intro={enquiry.intro}
            words={enquiry.words}
            guests={guests}
            cateringOccasions={cateringOccasions}
            banquetOccasions={banquetOccasions}
            phone={phone ? { text: phone, href: telLink(phone) } : undefined}
          />
        )}
      </div>
    </section>
  )
}
