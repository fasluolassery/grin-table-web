'use client'

import { useEffect, useRef, useState } from 'react'

/** Every event video on the page: only one plays at a time, since they carry sound. */
const all = new Set<HTMLVideoElement>()

type Props = {
  id: string
  title: string
  src: string
  poster?: string
  label: string
  hint: string
}

/** 61.4 -> "1:01". */
const length = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/**
 * An event video with sound (REQ-088): the browser's controls, never autoplay; pressing
 * play pauses the others, and it pauses as soon as it leaves view. The caption shows its
 * length once the browser has read it: "1:01 · press play for sound".
 */
export function EventVideo({ id, title, src, poster, label, hint }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [seconds, setSeconds] = useState<number | null>(null)
  useEffect(() => {
    const v = video.current
    if (!v) return
    all.add(v)
    // Q155a: the length is read from the file as it loads; nothing is stored.
    const onMeta = () => Number.isFinite(v.duration) && setSeconds(v.duration)
    onMeta()
    v.addEventListener('loadedmetadata', onMeta)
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
      v.removeEventListener('loadedmetadata', onMeta)
      watch?.disconnect()
    }
  }, [])
  return (
    <figure className="evv-fig" aria-labelledby={`evv-${id}`}>
      <div className="evv-frame">
        <video
          ref={video}
          controls
          playsInline
          preload="metadata"
          poster={poster}
          aria-label={label}
        >
          <source src={src} type="video/mp4" />
        </video>
      </div>
      <figcaption className="evv-cap">
        <h3 className="evv-title" id={`evv-${id}`}>
          {title}
        </h3>
        <p className="evv-meta">
          {seconds !== null && `${length(seconds)} · `}
          {hint}
        </p>
      </figcaption>
    </figure>
  )
}
