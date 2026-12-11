'use client'

import { useEffect, useState, type RefObject } from 'react'

/**
 * Q271a (ADR-0063): true once the element is within about a screen of view, and from then on.
 * A video's still image and details wait for it, so they never compete with the first screen.
 */
export function useNear(ref: RefObject<Element | null>) {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    if (!('IntersectionObserver' in window)) {
      queueMicrotask(() => setNear(true)) // very old browsers: load as before
      return
    }
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setNear(true)
        watch.disconnect()
      },
      { rootMargin: '100% 0px' },
    )
    watch.observe(el)
    return () => watch.disconnect()
  }, [ref, near])
  return near
}
