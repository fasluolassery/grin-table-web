'use client'

import { useEffect } from 'react'

/**
 * v15's page script, the parts every section relies on: `is-loaded` starts the entrance
 * animations, and any key, tap or scroll during the opening veil clears it at once.
 */
/** REQ-122: a part enters once it is this far (percent of the screen) into view. */
const ENTER_MARGIN = 10

export function PageMotion() {
  // REQ-122 (sampler 4 and 2): sections enter as the visitor reaches them.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Only what starts below the first screen waits; the first screen is never held back.
    const below = [...document.querySelectorAll<HTMLElement>('[data-lines], [data-cards]')].filter(
      (el) => el.getBoundingClientRect().top > innerHeight,
    )
    const watch = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.classList.add('is-shown')
          watch.unobserve(e.target)
        }),
      { rootMargin: `0px 0px -${ENTER_MARGIN}% 0px` },
    )
    below.forEach((el) => {
      el.classList.add('enter-wait')
      watch.observe(el)
    })
    return () => watch.disconnect()
  }, [])

  useEffect(() => {
    const root = document.documentElement
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-loaded')))
    if (!root.classList.contains('has-veil')) return
    // REQ-119: the veil's length comes from motion.css, the one place timings live.
    const VEIL_MS = parseFloat(getComputedStyle(root).getPropertyValue('--motion-veil-total')) || 0
    const t0 = performance.now()
    const events = ['keydown', 'pointerdown', 'wheel', 'touchstart', 'focusin'] as const
    const stop = () => events.forEach((ev) => removeEventListener(ev, skip, true))
    const skip = () => {
      if (performance.now() - t0 < VEIL_MS) root.classList.add('veil-skip')
      stop()
    }
    events.forEach((ev) => addEventListener(ev, skip, { capture: true, passive: true }))
    const timer = setTimeout(stop, VEIL_MS + 100)
    return () => {
      clearTimeout(timer)
      stop()
    }
  }, [])
  return null
}
