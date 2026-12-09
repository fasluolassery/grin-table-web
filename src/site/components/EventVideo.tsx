'use client'

import { useEffect, useRef } from 'react'

/** Every event video on the page: only one plays at a time, since they carry sound. */
const all = new Set<HTMLVideoElement>()

type Props = { src: string; poster?: string; label: string }

/**
 * An event video with sound (REQ-088): the browser's controls, never autoplay; pressing
 * play pauses the others, and it pauses as soon as it leaves view.
 */
export function EventVideo({ src, poster, label }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = video.current
    if (!v) return
    all.add(v)
    const onPlay = () => all.forEach((o) => o !== v && !o.paused && o.pause())
    v.addEventListener('play', onPlay)
    const watch =
      'IntersectionObserver' in window
        ? new IntersectionObserver(([e]) => !e.isIntersecting && !v.paused && v.pause(), {
            threshold: 0.4,
          })
        : null
    watch?.observe(v)
    return () => {
      all.delete(v)
      v.removeEventListener('play', onPlay)
      watch?.disconnect()
    }
  }, [])
  return (
    <div className="evv-frame">
      <video ref={video} controls playsInline preload="metadata" poster={poster} aria-label={label}>
        <source src={src} type="video/mp4" />
      </video>
    </div>
  )
}
