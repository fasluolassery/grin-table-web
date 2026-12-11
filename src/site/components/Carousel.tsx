'use client'

import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'

type Words = { previous: string; next: string; of: string; swipeHint: string; carousel: string }

type Props = {
  /** Read aloud, e.g. "Signature dishes". */
  name: string
  /** The item word, e.g. "Dish" in "Dish 1 of 37". */
  item: string
  words: Words
  /** One <li> per slide. */
  children: ReactNode[]
  wrapClass?: string
  trackClass?: string
  /** False when the slides hold their own controls (the event videos), as in v15. */
  trackFocusable?: boolean
  trackId?: string
}

/**
 * REQ-088: v15's carousel. Swipe or scroll the track; arrows and the arrow, Home and End
 * keys move one slide. REQ-096 (Q186a-Q188a): no visible counter or progress bar; the
 * count is still read aloud, and on phones the arrows hide, since phones swipe.
 */
export function Carousel({
  name,
  item,
  words,
  children,
  wrapClass = '',
  trackClass,
  trackFocusable = true,
  trackId,
}: Props) {
  const track = useRef<HTMLUListElement>(null)
  const [index, setIndex] = useState(0)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(children.length <= 1)
  const total = children.length

  const slides = () => [...(track.current?.children ?? [])] as HTMLElement[]
  const maxScroll = () =>
    track.current ? track.current.scrollWidth - track.current.clientWidth : 0
  const current = useCallback(() => {
    const left = track.current?.scrollLeft ?? 0
    let best = 0
    let distance = Infinity
    slides().forEach((slide, i) => {
      const d = Math.abs(slide.offsetLeft - left)
      if (d < distance) {
        distance = d
        best = i
      }
    })
    return best
  }, [])

  const update = useCallback(() => {
    const el = track.current
    if (!el) return
    const max = maxScroll()
    const front = el.scrollLeft >= max - 2 ? total - 1 : current()
    setIndex(front)
    // REQ-125 (sampler 26): the slide in front is marked, so it can stand out (carousel.css).
    slides().forEach((slide, i) => slide.toggleAttribute('data-front', i === front))
    el.setAttribute('data-fronted', '')
    setAtStart(el.scrollLeft <= 2)
    setAtEnd(el.scrollLeft >= max - 2)
  }, [current, total])

  useEffect(() => {
    const el = track.current
    if (!el) return
    let timer: ReturnType<typeof setTimeout>
    const onScroll = () => {
      clearTimeout(timer)
      timer = setTimeout(update, 40)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', update, { passive: true })
    update()
    return () => {
      clearTimeout(timer)
      el.removeEventListener('scroll', onScroll)
      removeEventListener('resize', update)
    }
  }, [update])

  const behavior = (): ScrollBehavior =>
    matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  const goTo = (i: number) => {
    const all = slides()
    const slide = all[Math.max(0, Math.min(all.length - 1, i))]
    if (slide)
      track.current?.scrollTo({
        left: Math.min(slide.offsetLeft, maxScroll()),
        behavior: behavior(),
      })
  }
  const go = (dir: 1 | -1) => {
    const c = current()
    const atSlide = Math.abs((slides()[c]?.offsetLeft ?? 0) - (track.current?.scrollLeft ?? 0)) < 4
    goTo(dir > 0 ? c + 1 : atSlide ? c - 1 : c)
  }
  const onKey = (e: React.KeyboardEvent) => {
    const el = track.current
    if (!el) return
    if (e.key === 'ArrowRight') go(1)
    else if (e.key === 'ArrowLeft') go(-1)
    else if (e.key === 'Home') el.scrollTo({ left: 0, behavior: behavior() })
    else if (e.key === 'End') el.scrollTo({ left: el.scrollWidth, behavior: behavior() })
    else return
    e.preventDefault()
  }

  const noun = item.toLowerCase()
  return (
    <div
      className={`rv-wrap ${wrapClass}`.trim()}
      role="region"
      aria-roledescription={words.carousel}
      aria-label={name}
    >
      <p className="visually-hidden" aria-live="polite">
        {item} {index + 1} {words.of} {total}
      </p>
      <div className="rv-bar">
        <div className="rv-ctrl">
          <button
            className="rv-btn"
            type="button"
            aria-label={`${words.previous} ${noun}`}
            aria-disabled={atStart}
            onClick={() => go(-1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            className="rv-btn"
            type="button"
            aria-label={`${words.next} ${noun}`}
            aria-disabled={atEnd}
            onClick={() => go(1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
      <ul
        ref={track}
        className={`rv-track ${trackClass ?? ''}`.trim()}
        id={trackId}
        data-cards
        tabIndex={trackFocusable ? 0 : undefined}
        aria-label={`${name}, ${words.swipeHint}`}
        onKeyDown={onKey}
      >
        {children}
      </ul>
    </div>
  )
}
