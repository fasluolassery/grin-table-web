'use client'

import { useEffect, useState } from 'react'

type Props = {
  label: string
  directions: { label: string; href: string } | null
  call: { label: string; href: string } | null
}

/** v15's phone bar: shows once the hero's first button has scrolled away, hides over the form. */
export function ActionBar({ label, directions, call }: Props) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const heroButton = document.querySelector('[data-hero-cta]')
    const form = document.querySelector('[data-enquiry]')
    if (!('IntersectionObserver' in window)) return
    // REQ-093: with the hero or its button switched off, the bar shows from the start.
    let heroGone = !heroButton
    let inForm = false
    const update = () => setVisible(heroGone && !inForm)
    update()
    const watchHero = new IntersectionObserver(([e]) => {
      heroGone = !e.isIntersecting && e.boundingClientRect.top < 0
      update()
    })
    if (heroButton) watchHero.observe(heroButton)
    const watchForm = new IntersectionObserver(
      ([e]) => {
        inForm = e.isIntersecting
        update()
      },
      { threshold: 0.1 },
    )
    if (form) watchForm.observe(form)
    return () => {
      watchHero.disconnect()
      watchForm.disconnect()
    }
  }, [])

  if (!directions && !call) return null
  return (
    <div className={`action-bar${visible ? ' is-visible' : ''}`} aria-label={label}>
      {directions && (
        <a className="btn btn-ghost-dark" href={directions.href} rel="noopener noreferrer">
          {directions.label}
        </a>
      )}
      {call && (
        <a className="btn btn-primary" href={call.href}>
          {call.label}
        </a>
      )}
    </div>
  )
}
