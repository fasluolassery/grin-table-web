'use client'

import { useEffect, useRef, useState } from 'react'

export type DateWords = {
  datePlaceholder: string
  openCalendar: string
  chooseDate: string
  previousMonth: string
  nextMonth: string
  dateError: string
}

const LOCALE = 'en-IN'
/** "3 Apr 2027", as v15 writes dates. */
export const formatDate = (d: Date) =>
  d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' })
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

/** "3 Apr 2027", "3/4/2027" or "2027-04-03" -> that day, or null. */
export const parseDate = (text: string) => {
  const t = text.trim()
  if (!t) return null
  const d = new Date(t.replace(/(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/, '$3-$2-$1'))
  return Number.isNaN(d.getTime()) ? null : startOfDay(d)
}

/** Monday-first weekday names from the browser, "Mo" to "Su", as v15 shows them. */
const weekdays = () =>
  Array.from({ length: 7 }, (_, i) =>
    new Date(2024, 0, 1 + i).toLocaleDateString(LOCALE, { weekday: 'short' }).slice(0, 2),
  )

type Props = {
  id: string
  name: string
  words: DateWords
  value: string
  onChange: (value: string) => void
  /** Set when the date can't be read, so the form can show the error. */
  onInvalid: (message: string | null) => void
  errorId: string
  invalid: boolean
  /** REQ-095: editors can make the event date optional. */
  required?: boolean
}

/** v15's date field (REQ-088): type a date, or pick one on a month grid; past days are off. */
export function DateField({
  id,
  name,
  words,
  value,
  onChange,
  onInvalid,
  errorId,
  invalid,
  required = true,
}: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<Date | null>(null)

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const today = startOfDay(new Date())
  const selected = parseDate(value)
  const openCalendar = () => {
    const base = selected && selected >= today ? selected : today
    setView(new Date(base.getFullYear(), base.getMonth(), 1))
    setOpen(true)
  }
  const pick = (day: Date) => {
    onChange(formatDate(day))
    onInvalid(null)
    setOpen(false)
    input.current?.focus()
  }

  let grid: React.ReactNode = null
  if (open && view) {
    const y = view.getFullYear()
    const m = view.getMonth()
    const offset = (new Date(y, m, 1).getDay() + 6) % 7
    const days = new Date(y, m + 1, 0).getDate()
    const atFirstMonth = y === today.getFullYear() && m === today.getMonth()
    grid = (
      <div className="cal" role="dialog" aria-label={words.chooseDate}>
        <div className="cal-head">
          <button
            type="button"
            className="cal-nav"
            aria-label={words.previousMonth}
            disabled={atFirstMonth}
            onClick={() => setView(new Date(y, m - 1, 1))}
          >
            ‹
          </button>
          <p className="cal-month">
            {view.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })}
          </p>
          <button
            type="button"
            className="cal-nav"
            aria-label={words.nextMonth}
            onClick={() => setView(new Date(y, m + 1, 1))}
          >
            ›
          </button>
        </div>
        <div className="cal-grid">
          {weekdays().map((d) => (
            <span key={d} className="cal-dow">
              {d}
            </span>
          ))}
          {Array.from({ length: offset }, (_, i) => (
            <span key={`e${i}`} className="cal-day is-empty" />
          ))}
          {Array.from({ length: days }, (_, i) => {
            const date = new Date(y, m, i + 1)
            return (
              <button
                key={i}
                type="button"
                className="cal-day"
                disabled={date < today}
                aria-pressed={selected?.getTime() === date.getTime()}
                aria-label={formatDate(date)}
                onClick={() => pick(date)}
              >
                {i + 1}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="date-wrap" ref={wrap}>
      <input
        ref={input}
        id={id}
        name={name}
        type="text"
        placeholder={words.datePlaceholder}
        autoComplete="off"
        required={required}
        aria-describedby={errorId}
        aria-invalid={invalid || undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onClick={() => !open && openCalendar()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'Enter') {
            e.preventDefault()
            openCalendar()
          }
        }}
        onBlur={() => {
          if (!value.trim()) return
          const d = parseDate(value)
          if (!d) return onInvalid(words.dateError)
          onInvalid(null)
          onChange(formatDate(d))
        }}
      />
      <button
        type="button"
        className="date-btn"
        aria-label={words.openCalendar}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault()
          if (open) setOpen(false)
          else openCalendar()
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="5.5" width="16" height="14" rx="1" />
          <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
        </svg>
      </button>
      {grid}
    </div>
  )
}
