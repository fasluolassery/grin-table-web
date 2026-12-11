import { shown } from './blocks'
import { PRIVACY_PATH } from './seo'

/**
 * REQ-103 (ADR-0061 S7, Q249a): what a link on this site can lead to. The home page's sections
 * (the hero is "top"), whether each is shown, and whether the privacy page is published.
 */
export type LinkTargets = {
  sections: { anchor: string; shown: boolean; empty?: string }[]
  privacyLive: boolean
}

/**
 * REQ-103 (Q252a), REQ-112, REQ-113 (ADR-0062 Q257a): the sections that hold their own items
 * and are left out while they have none (sections/Dishes.tsx, sections/Team.tsx). Every other
 * section requires its heading or photo before it can be saved, so it can't be empty.
 */
export const HOLDS_ITS_OWN = {
  dishes: { list: 'dishes', what: 'dishes', where: 'this section’s Dishes list' },
  team: { list: 'photos', what: 'team photos', where: 'this section’s Team photos' },
} as const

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
  if (section.empty) return section.empty
  return null
}

/** REQ-103: the link targets from the home page and the privacy page, as the CMS reads them. */
export function linkTargets(
  home: {
    hero?: { show?: boolean | null } | null
    sections?:
      | ({ anchor?: string | null; show?: boolean | null; blockType?: string } & Record<
          string,
          unknown
        >)[]
      | null
  },
  privacy: { title?: string | null; parts?: unknown[] | null },
): LinkTargets {
  const empty = (section: { blockType?: string } & Record<string, unknown>) => {
    const { blockType } = section
    const own = HOLDS_ITS_OWN[blockType as keyof typeof HOLDS_ITS_OWN]
    if (!own) return undefined
    const items = section[own.list]
    if (Array.isArray(items) && items.length > 0) return undefined
    return `This section has no ${own.what} yet, so it isn’t on the page and this link goes nowhere. Add them in ${own.where}.`
  }
  return {
    sections: [
      { anchor: 'top', shown: shown(home.hero) },
      ...(home.sections ?? [])
        .filter(
          (
            s,
          ): s is { anchor: string; show?: boolean | null; blockType?: string } & Record<
            string,
            unknown
          > => Boolean(s.anchor),
        )
        .map((s) => ({ anchor: s.anchor, shown: shown(s), empty: empty(s) })),
    ],
    privacyLive: Boolean(privacy.title && privacy.parts?.length),
  }
}
