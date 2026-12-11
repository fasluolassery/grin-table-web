'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

import { pageLink } from '../format'
import { BAR_COLOUR } from '../theme'
import { type Button, SiteButton } from './SiteButton'

type Image = { url: string; alt: string }
type Props = {
  links: { label: string; link: string }[]
  /** REQ-094: the header's one button, in its chosen style. */
  button: Button | null
  logo: Image | null
  compactOnDark: Image | null
  compactOnLight: Image | null
  words: { homeLink: string; menuName: string; openMenu: string; closeMenu: string }
  /** REQ-096 (U6): the phone menu ends with the hours, a call link and directions. */
  contact: {
    hoursTitle: string
    hours: { days: string; times: string }[]
    call: { label: string; href: string; text: string } | null
    directions: { label: string; href: string } | null
  }
  /** The page opens with a hero photo, so the header starts see-through over it. */
  overHero: boolean
  /** The dark fade behind the menu, there to read it over a photo. */
  scrim: boolean
  /** The phone browser's bar colour when the menu is closed (Q200). */
  barColour: string
}

/** REQ-121: how far the page must scroll one way before the header hides or returns. */
const HIDE_AFTER_PX = 8
/** REQ-121: near the top of the page the header always shows. */
const HIDE_BELOW_PX = 120

/** v15's header: logo, menu, Enquire button; compact once past the hero; phone menu. */
export function Header({
  links,
  button,
  logo,
  compactOnDark,
  compactOnLight,
  words,
  overHero: overHeroOnHome,
  scrim,
  barColour,
  contact,
}: Props) {
  // REQ-100: the header also frames "page not found"; there, links lead home and it is solid.
  const onHome = usePathname() === '/'
  const overHero = overHeroOnHome && onHome
  const [open, setOpen] = useState(false)
  // REQ-093: with no hero photo to sit over, the header is solid from the start.
  const [pastHero, setPastHero] = useState(!overHero)
  const toggle = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const header = useRef<HTMLElement>(null)
  // REQ-121 (sampler 24): out of the way while reading down the page, back on the way up.
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    const update = () => {
      const y = window.scrollY
      const moved = y - last
      if (Math.abs(moved) < HIDE_AFTER_PX) return
      last = y
      // Kept while a keyboard user is in it; a clicked link keeps focus but is not in use.
      const inUse = Boolean(header.current?.querySelector(':focus-visible'))
      setHidden(moved > 0 && y > HIDE_BELOW_PX && !inUse)
    }
    const show = () => header.current?.querySelector(':focus-visible') && setHidden(false)
    addEventListener('scroll', update, { passive: true })
    header.current?.addEventListener('focusin', show)
    const el = header.current
    return () => {
      removeEventListener('scroll', update)
      el?.removeEventListener('focusin', show)
    }
  }, [])

  // REQ-096 Q200: while the menu is open, the phone browser's bar turns the menu's green.
  useEffect(() => {
    const bar = document.querySelector('meta[name="theme-color"]')
    bar?.setAttribute('content', open ? BAR_COLOUR.menu : barColour)
  }, [open, barColour])
  useEffect(() => {
    if (!overHero) return
    const update = () => {
      // REQ-100: "something went wrong" in place of the home page has no hero to sit over.
      if (!document.querySelector('section.hero')) return setPastHero(true)
      const hero = document.querySelector('.hero-photo')
      setPastHero(hero ? hero.getBoundingClientRect().top <= -80 : window.scrollY > 80)
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update, { passive: true })
    return () => {
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [overHero])

  const setMenu = useCallback((next: boolean) => {
    setOpen(next)
    document.body.style.overflow = next ? 'hidden' : ''
  }, [])

  useEffect(() => {
    if (!open) return
    menu.current?.querySelector<HTMLElement>('a, button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(false)
        toggle.current?.focus()
        return
      }
      if (e.key !== 'Tab' || !menu.current) return
      const els = [...menu.current.querySelectorAll<HTMLElement>('a, button')].filter(
        (el) => el.offsetParent !== null,
      )
      const first = els[0]
      const last = els[els.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last?.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first?.focus()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open, setMenu])

  const items = links.map((l) => (
    <li key={l.link + l.label}>
      <a href={pageLink(l.link, onHome)}>{l.label}</a>
    </li>
  ))

  return (
    <header
      ref={header}
      className={`site-header${open || pastHero ? ' is-scrolled' : ''}${scrim ? '' : ' no-scrim'}${
        hidden && !open ? ' is-hidden' : ''
      }`}
      data-header
    >
      <div className="wrap header-inner">
        <a className="brand" href={onHome ? '#top' : '/'} aria-label={words.homeLink}>
          {logo && <img src={logo.url} alt={logo.alt} className="brand-full" />}
          {(compactOnDark || compactOnLight) && (
            <span className="brand-marks">
              {compactOnDark && (
                <img
                  src={compactOnDark.url}
                  alt=""
                  aria-hidden="true"
                  className="brand-compact brand-compact--on-dark"
                />
              )}
              {compactOnLight && (
                <img
                  src={compactOnLight.url}
                  alt=""
                  aria-hidden="true"
                  className="brand-compact brand-compact--on-light"
                />
              )}
            </span>
          )}
        </a>
        <div className="nav-row">
          <nav className="primary-nav" aria-label={words.menuName}>
            <ul>{items}</ul>
          </nav>
          {button && (
            <SiteButton
              button={button}
              className="btn-sm header-cta"
              onHome={onHome}
              textClassName="header-cta header-cta--text"
            />
          )}
        </div>
        <button
          ref={toggle}
          className="menu-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setMenu(!open)}
        >
          <span className="visually-hidden">{open ? words.closeMenu : words.openMenu}</span>
          <span className="menu-bars" aria-hidden="true" />
        </button>
      </div>
      <div
        ref={menu}
        className="mobile-menu"
        id="mobile-menu"
        hidden={!open}
        onClick={(e) => (e.target as HTMLElement).closest('a') && setMenu(false)}
      >
        <ul>{items}</ul>
        {button && (
          <a className="btn btn-primary btn-block" href={pageLink(button.link, onHome)}>
            {button.label}
          </a>
        )}
        <div className="menu-contact">
          {contact.hours.length > 0 && (
            <div>
              <p className="menu-contact-h">{contact.hoursTitle}</p>
              {contact.hours.map((row, i) => (
                <p key={i}>
                  {row.days}, {row.times}
                </p>
              ))}
            </div>
          )}
          {contact.call && (
            <a className="menu-contact-link" href={contact.call.href}>
              {contact.call.label} {contact.call.text}
            </a>
          )}
          {contact.directions && (
            <a
              className="menu-contact-link"
              href={contact.directions.href}
              rel="noopener noreferrer"
            >
              {contact.directions.label} <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </header>
  )
}
