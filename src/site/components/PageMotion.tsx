'use client'

import { useEffect } from 'react'

/**
 * v15's page script, the parts every section relies on: `is-loaded` starts the entrance
 * animations, and any key, tap or scroll during the opening veil clears it at once.
 */
export function PageMotion() {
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
