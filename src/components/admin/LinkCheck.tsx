'use client'

import { useField } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

import { FILLED_FROM, linkProblem, linkTargets, type LinkTargets } from '@/lib/linkCheck'

/** How long the home page and privacy page, once read, are trusted before reading them again. */
const FRESH_MS = 3000
let cached: { at: number; targets: Promise<LinkTargets | null> } | null = null

/**
 * The latest saved home page (drafts included: they save themselves), the live privacy page,
 * and how many dishes and team members are published (Q252a).
 */
function loadTargets(): Promise<LinkTargets | null> {
  if (cached && Date.now() - cached.at < FRESH_MS) return cached.targets
  const read = (path: string) =>
    fetch(path, { credentials: 'include' }).then((r) => (r.ok ? r.json() : Promise.reject()))
  const lists = Object.entries(FILLED_FROM)
  const published = (collection: string) =>
    read(`/api/${collection}?limit=1&depth=0&where[_status][equals]=published`).then(
      (r: { totalDocs: number }) => r.totalDocs,
    )
  const targets = Promise.all([
    read('/api/globals/home-page?depth=0&draft=true'),
    read('/api/globals/privacy-page?depth=0'),
    Promise.all(lists.map(([, l]) => published(l.collection))),
  ])
    .then(([home, privacy, counts]) =>
      linkTargets(home, privacy, Object.fromEntries(lists.map(([k], i) => [k, counts[i]]))),
    )
    .catch(() => null) // can't check right now: say nothing rather than something wrong
  cached = { at: Date.now(), targets }
  return targets
}

/**
 * REQ-103 (ADR-0061 S7, Q250a, Q251a): under every link field, a warning when the link won't
 * work: a section that doesn't exist or is switched off, or a page that isn't there. Saving
 * still works; the editor may be about to add the section.
 */
export function LinkCheck({ path }: { path: string }) {
  const { value } = useField<string>({ path })
  const [problem, setProblem] = useState<string | null>(null)

  useEffect(() => {
    let current = true
    const timer = setTimeout(() => {
      loadTargets().then((targets) => {
        if (current) setProblem(targets ? linkProblem(value, targets) : null)
      })
    }, 400)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [value])

  if (!problem) return null
  return (
    <p
      className="link-check"
      role="status"
      style={{ margin: '6px 0 0', color: 'var(--theme-warning-750, #8a5a00)', fontSize: 13 }}
    >
      ⚠ {problem}
    </p>
  )
}
