'use client'

import { useEffect, useRef } from 'react'

type Props = {
  src: string
  poster?: string
  label: string
  className?: string
  /** A media query where this video is hidden: there it is never loaded. */
  hideOn?: string
}

/** A muted hero loop; visitors who ask for less motion see only its still image. */
export function HeroVideo({ src, poster, label, className, hideOn }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = video.current
    if (!el) return
    const hidden = hideOn ? matchMedia(hideOn) : null
    const update = () => {
      if (hidden?.matches) return el.pause()
      if (!el.src) el.src = src
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) void el.play()
    }
    update()
    hidden?.addEventListener('change', update)
    return () => hidden?.removeEventListener('change', update)
  }, [src, hideOn])
  return (
    <video
      ref={video}
      className={className}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
    />
  )
}
