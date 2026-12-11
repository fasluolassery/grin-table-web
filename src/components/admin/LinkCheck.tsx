'use client'

import { useField } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

import { linkProblem, linkTargets, type LinkTargets } from '@/lib/linkCheck'

/** How long the home page and privacy page, once read, are trusted before reading them again. */
const FRESH_MS = 3000
let cached: { at: number; targets: Promise<LinkTargets | null> } | null = null

/**
 * The latest saved home page (drafts included: they save themselves; its sections hold their
 * dishes and team photos, Q252a, REQ-112, REQ-113) and the live privacy page.
 */
function loadTargets(): Promise<LinkTargets | null> {
  if (cached && Date.now() - cached.at < FRESH_MS) return cached.targets
  const read = (path: string) =>
    fetch(path, { credentials: 'include' }).then((r) => (r.ok ? r.json() : Promise.reject()))
  const targets = Promise.all([
    read('/api/globals/home-page?depth=0&draft=true'),
    read('/api/globals/privacy-page?depth=0'),
  ])
    .then(([home, privacy]) => linkTargets(home, privacy))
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
