import { Fragment } from 'react'

import { hoursLines, telLink } from '../format'
import { addressLines } from '@/lib/address'
import { media, type Site } from '../data'
import { PageLink } from './PageLink'
import { PRIVACY_PATH } from '@/lib/seo'

/** v15's footer: logo, Visit, Hours, Explore (the header's links), Contact, copyright. */
export function Footer({ site, privacy }: { site: Site; privacy: boolean }) {
  const { header, details, page, location } = site
  const words = page.shared!
  const logo = media(details.logo?.onDark)
  const phone = location?.phones?.[0]
  const lines = (text: string) =>
    text.split('\n').map((line, i, all) => (
      <Fragment key={i}>
        {line}
        {i < all.length - 1 && <br />}
      </Fragment>
    ))

  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          {logo && <img src={logo.url!} alt={logo.alt} loading="lazy" />}
        </div>
        {addressLines(location?.address).length > 0 && (
          <div className="footer-col footer-col--wide">
            <h2 className="footer-h">{words.footerVisit}</h2>
            <p>{lines(addressLines(location!.address).join('\n'))}</p>
            {location!.mapUrl && (
              <p>
                <a href={location!.mapUrl} rel="noopener noreferrer">
                  {words.getDirections} <span aria-hidden="true">↗</span>
                </a>
              </p>
            )}
          </div>
        )}
        {location?.hours?.length ? (
          <div className="footer-col footer-col--wide">
            <h2 className="footer-h">{words.footerHours}</h2>
            {hoursLines(location, words, words.midnight).map((row, i) => (
              <p key={i}>
                {row.days}
                <br />
                {row.times}
              </p>
            ))}
          </div>
        ) : null}
        {header.links?.length ? (
          <div className="footer-col">
            <h2 className="footer-h">{words.footerExplore}</h2>
            <ul className="footer-links">
              {header.links.map((l) => (
                <li key={l.id}>
                  <PageLink link={l.link}>{l.label}</PageLink>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="footer-col footer-cta">
          <h2 className="footer-h">{words.footerContact}</h2>
          {phone && (
            <p>
              {words.call} <a href={telLink(phone)}>{phone}</a>
            </p>
          )}
          {details.socialLinks?.map((s) => (
            <p key={s.id}>
              <a href={s.url} rel="noopener noreferrer">
                {typeof s.platform === 'object' ? s.platform.name : ''}{' '}
                <span aria-hidden="true">↗</span>
              </a>
            </p>
          ))}
        </div>
      </div>
      {(details.companyName || privacy) && (
        <div className="wrap footer-base">
          {details.companyName && (
            <p>
              © {new Date().getFullYear()} {details.companyName}
            </p>
          )}
          {/* REQ-102 (Q245a, Q247b): the only link to the privacy page, once it is published. */}
          {privacy && (
            <p>
              <a href={PRIVACY_PATH}>{words.privacyLink}</a>
            </p>
          )}
        </div>
      )}
    </footer>
  )
}
