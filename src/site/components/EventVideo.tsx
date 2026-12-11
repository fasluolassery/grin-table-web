'use client'

import { useEffect, useRef, useState } from 'react'

import { useNear } from './useNear'

/** Every event video on the page: only one plays at a time, since they carry sound. */
const all = new Set<HTMLVideoElement>()

type Props = {
  id: string
  title: string
  src: string
  poster?: string
  label: string
  hint: string
  /** REQ-096 (U1): the play button's words, like "Play video". */
  playLabel: string
}

/** 61.4 -> "1:01". */
const length = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/**
 * An event video with sound (REQ-088): never autoplay; a play button, then the browser's
 * controls (REQ-096 U1); pressing
 * play pauses the others, and it pauses as soon as it leaves view. The caption shows its
 * length once the browser has read it: "1:01 · press play for sound".
 */
export function EventVideo({ id, title, src, poster, label, hint, playLabel }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [seconds, setSeconds] = useState<number | null>(null)
  // REQ-096 (U1): the still and a branded play button first; the browser's controls once it plays.
  const [started, setStarted] = useState(false)
  // Q271a: the still image and the length (read from the file) load only near view.
  const near = useNear(video)
  useEffect(() => {
    const v = video.current
    if (!v) return
    all.add(v)
    // Q155a: the length is read from the file as it loads; nothing is stored.
    const onMeta = () => Number.isFinite(v.duration) && setSeconds(v.duration)
    onMeta()
    v.addEventListener('loadedmetadata', onMeta)
    const onPlay = () => {
      setStarted(true)
      all.forEach((o) => o !== v && !o.paused && o.pause())
    }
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
          controls={started}
          playsInline
          preload={near ? 'metadata' : 'none'}
          poster={near ? poster : undefined}
          aria-label={label}
        >
          <source src={src} type="video/mp4" />
        </video>
        {!started && (
          <button
            className="evv-play"
            type="button"
            aria-label={`${playLabel}: ${title}`}
            onClick={() => void video.current?.play()}
          >
            <span className="evv-play-ico" aria-hidden="true" />
          </button>
        )}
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
