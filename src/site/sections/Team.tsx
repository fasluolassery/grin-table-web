import type { CareersBlock, Media, TeamBlock } from '@/payload-types'

import { Carousel } from '../components/Carousel'
import { getPublished, media, type Site } from '../data'
import { pageLink } from '../format'
import { CardPhoto } from './Dishes'

/**
 * 5. The team (REQ-017, Q157a, Q158a): every published member's photo, in the editors'
 * order; each photo's description is read aloud.
 */
export async function Team({ site, block }: { site: Site; block: TeamBlock }) {
  const section = block
  const id = block.anchor
  const photos = (await getPublished('team-members'))
    .map((m) => media(m.photo))
    .filter((photo): photo is Media => Boolean(photo))
  if (!section?.heading || photos.length === 0) return null
  return (
    <section className="team tm" id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <header className="section-head section-head--center">
          <p className="label">{section.label}</p>
          <h2 id={`${id}-title`} className="h2">
            {section.heading}
          </h2>
          <p className="lead">{section.intro}</p>
        </header>
        <Carousel
          name={section.words.photosName}
          item={section.words.item}
          words={site.page.shared!}
          wrapClass="rv-wrap--wide"
          trackClass="rv-track--media r45"
          trackId={`${id}-track`}
        >
          {photos.map((photo) => (
            <li key={photo.id} className="rv-card cx-slide">
              <CardPhoto file={photo} sizes="(max-width: 720px) 82vw, 420px" />
            </li>
          ))}
        </Carousel>
      </div>
    </section>
  )
}

/** 6. Careers: a short invitation and, when both are set, a button. */
export function Careers({ block }: { block: CareersBlock }) {
  const section = block
  const id = block.anchor
  if (!section?.heading) return null
  const button = section.button
  return (
    <section className="careers cr" id={id} aria-labelledby={`${id}-title`}>
      <div className="wrap cr-v10">
        <div>
          <p className="label">{section.label}</p>
          <h2 id={`${id}-title`} className="h3 careers-title">
            {section.heading}
          </h2>
          <p className="careers-invite">{section.text}</p>
        </div>
        {button?.label && button.link && (
          <a className="btn btn-primary btn-lg" href={pageLink(button.link)}>
            {button.label}
          </a>
        )}
      </div>
    </section>
  )
}
