import type { ReactNode } from 'react'

type Emblem = { url: string; alt: string } | null

/**
 * REQ-100 (Q237a, Q238a): the short message shown for "page not found" and "something went
 * wrong", inside the site's own header and footer: emblem, heading, a line, then buttons.
 */
export function StatusPage({
  emblem,
  title,
  text,
  children,
}: {
  emblem: Emblem
  title: string
  text: string
  children?: ReactNode
}) {
  return (
    <section className="status-page">
      <div className="wrap status-inner">
        {emblem && <img className="status-emblem" src={emblem.url} alt="" aria-hidden="true" />}
        <h1 className="status-title">{title}</h1>
        <p className="status-text">{text}</p>
        <div className="status-actions">{children}</div>
      </div>
    </section>
  )
}
