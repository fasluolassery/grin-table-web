'use client'

import { useRowLabel } from '@payloadcms/ui'

/** What a list row holds, so a closed row still says what's in it (REQ-092). */
export type RowKind =
  | 'link'
  | 'button'
  | 'web'
  | 'hours'
  | 'fact'
  | 'section'
  | 'question'
  | 'option'
  | 'answer'
  | 'part'
  | 'dish'
  | 'video'

const host = (url: unknown) => {
  try {
    return typeof url === 'string' && url ? new URL(url).host.replace(/^www\./, '') : ''
  } catch {
    return String(url ?? '')
  }
}

const summary = (kind: RowKind, row: Record<string, unknown>) => {
  switch (kind) {
    case 'link':
      return [row.label, row.link].filter(Boolean).join(' → ')
    case 'button': {
      // REQ-094: "See the menu → /#dishes · Filled"
      const style = { filled: 'Filled', outline: 'Outline', text: 'Text link' }[String(row.style)]
      return [[row.label, row.link].filter(Boolean).join(' → '), style].filter(Boolean).join(' · ')
    }
    case 'question': {
      // REQ-095: "How many children? · Number · required"
      const kind = {
        short: 'Short text',
        long: 'Long text',
        number: 'Number',
        dropdown: 'Dropdown',
        date: 'Date',
      }[String(row.kind)]
      return [row.question, kind, row.required ? 'required' : ''].filter(Boolean).join(' · ')
    }
    case 'option':
      return String(row.option ?? '')
    case 'answer':
      return [row.question, row.answer].filter(Boolean).join(': ')
    case 'web':
      return host(row.url)
    case 'section': // REQ-097: a section block's heading and where links jump to it
      return [row.heading, row.anchor && `/#${String(row.anchor)}`].filter(Boolean).join(' · ')
    case 'part': // REQ-102: a privacy page part's heading
      return String(row.heading ?? '')
    case 'dish': // REQ-112: a dish's name
      return String(row.name ?? '')
    case 'video': // REQ-114: an event video's title
      return String(row.title ?? '')
    case 'fact':
      return [row.label, row.value].filter(Boolean).join(': ')
    case 'hours': {
      const days = Array.isArray(row.days) ? (row.days as string[]) : []
      const when =
        days.length === 7
          ? 'Every day'
          : days.map((d) => d.charAt(0).toUpperCase() + d.slice(1)).join(', ')
      const times = row.opens && row.closes ? `${row.opens} to ${row.closes}` : ''
      return [when, times].filter(Boolean).join(', ')
    }
  }
}

/** A list row's title: a short summary of the row, or "<fallback> <number>" while it's empty. */
export function RowLabel({ kind, fallback }: { kind: RowKind; fallback: string }) {
  const { data, rowNumber } = useRowLabel<Record<string, unknown>>()
  const text = summary(kind, data ?? {})
  // REQ-097: a section block also says which kind it is, like "Catering & Banquets: …"
  if (kind === 'section') {
    const title = text ? `${fallback}: ${text}` : fallback
    // REQ-093 (Q177a): a switched-off block says so
    return <span>{data?.show === false ? `Hidden · ${title}` : title}</span>
  }
  return <span>{text || `${fallback} ${String((rowNumber ?? 0) + 1).padStart(2, '0')}`}</span>
}
