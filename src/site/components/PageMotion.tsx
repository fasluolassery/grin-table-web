'use client'

import { useEffect } from 'react'

/**
 * v15's page script, the parts every section relies on: `is-loaded` starts the entrance
 * animations, and any key, tap or scroll during the opening veil clears it at once.
 */
/** Q272a: how long the opening veil lasts (veil.css: 600 ms, then a 600 ms lift). */
const VEIL_MS = 1200

export function PageMotion() {
  useEffect(() => {
    const root = document.documentElement
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-loaded')))
    if (!root.classList.contains('has-veil')) return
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
