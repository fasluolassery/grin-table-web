'use client'

import { useEffect, useRef, useState } from 'react'

import { useNear } from './useNear'

type Props = {
  src: string
  poster?: string
  width?: number
  height?: number
  label: string
  words: { playVideo: string; pauseVideo: string }
  className?: string
}

/**
 * v15's muted loop (the kitchen video): loads and plays only while in view, with a
 * visible pause button (WCAG 2.2.2). With less motion it waits for the visitor's press.
 */
export function LoopVideo({ src, poster, width, height, label, words, className }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const figure = useRef<HTMLElement>(null)
  const userPaused = useRef(false)
  const [playing, setPlaying] = useState(false)
  const near = useNear(figure) // Q271a: the still image loads near view

  const load = () => {
    const v = video.current
    if (v && !v.src) v.src = src
  }

  useEffect(() => {
    const v = video.current
    const fig = figure.current
    if (!v || !fig) return
    userPaused.current = matchMedia('(prefers-reduced-motion: reduce)').matches
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    v.addEventListener('play', onPlay)
    v.addEventListener('pause', onPause)
    const watch =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            ([e]) => {
              if (e.isIntersecting) {
                if (userPaused.current) return
                if (!v.src) v.src = src
                v.play().catch(() => {})
              } else if (!v.paused) v.pause()
            },
            { rootMargin: '120px 0px', threshold: 0.2 },
          )
        : null
    watch?.observe(fig)
    return () => {
      watch?.disconnect()
      v.removeEventListener('play', onPlay)
      v.removeEventListener('pause', onPause)
    }
  }, [src])

  const toggle = () => {
    const v = video.current
    if (!v) return
    load()
    if (v.paused) {
      userPaused.current = false
      v.play().catch(() => {})
    } else {
      userPaused.current = true
      v.pause()
    }
  }

  return (
    <figure ref={figure} className={`vid ${className ?? ''}${playing ? '' : ' is-paused'}`}>
      <video
        ref={video}
        muted
        playsInline
        loop
        preload="none"
        poster={near ? poster : undefined}
        width={width}
        height={height}
        aria-label={label}
      />
      <button className="vid-toggle" type="button" aria-pressed={!playing} onClick={toggle}>
        <span className="vid-ico" aria-hidden="true" />
        <span className="visually-hidden">
          {playing ? words.pauseVideo : words.playVideo}: {label}
        </span>
      </button>
    </figure>
  )
}
