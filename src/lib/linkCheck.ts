import { shown } from './blocks'
import { PRIVACY_PATH } from './seo'

/**
 * REQ-103 (ADR-0061 S7, Q249a): what a link on this site can lead to. The home page's sections
 * (the hero is "top"), whether each is shown, and whether the privacy page is published.
 */
export type LinkTargets = {
  sections: { anchor: string; shown: boolean }[]
  privacyLive: boolean
}

/** Pages this site has besides the home page. */
const OTHER_PAGES = [PRIVACY_PATH]

/**
 * REQ-103 (Q249a, Q250a): why a link typed in the CMS won't work, or null if it will (or isn't
 * a link on this site: https://… and tel:… are not checked). A warning only; saving still works.
 */
export function linkProblem(link: string | null | undefined, targets: LinkTargets) {
  const value = link?.trim() ?? ''
  if (!value.startsWith('/') && !value.startsWith('#')) return null
  const [beforeHash, anchor = ''] = value.split('#', 2)
  const path = beforeHash.split('?')[0] || '/'

  if (path !== '/') {
    if (path === PRIVACY_PATH && !targets.privacyLive)
      return 'The privacy page isn’t published yet, so this link leads to “page not found”.'
    if (!OTHER_PAGES.includes(path))
      return `There’s no page at ${path} on this site, so this link leads to “page not found”. To link to a section, use /# and its link name, like /#events.`
    return null
  }
  if (!anchor) return null
  const section = targets.sections.find((s) => s.anchor === anchor)
  if (!section)
    return `No section has the link name “${anchor}”, so this link goes nowhere. Check the spelling, or the section’s Link name on the Home page.`
  if (!section.shown)
    return `The section “${anchor}” is switched off, so this link is left out of the site until it is shown again.`
  return null
}

/** REQ-103: the link targets from the home page and the privacy page, as the CMS reads them. */
export function linkTargets(
  home: {
    hero?: { show?: boolean | null } | null
    sections?: { anchor?: string | null; show?: boolean | null }[] | null
  },
  privacy: { title?: string | null; parts?: unknown[] | null },
): LinkTargets {
  return {
    sections: [
      { anchor: 'top', shown: shown(home.hero) },
      ...(home.sections ?? [])
        .filter((s): s is { anchor: string; show?: boolean | null } => Boolean(s.anchor))
        .map((s) => ({ anchor: s.anchor, shown: shown(s) })),
    ],
    privacyLive: Boolean(privacy.title && privacy.parts?.length),
  }
}
