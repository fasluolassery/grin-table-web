import type { HomePage } from '@/payload-types'

export type Block = NonNullable<HomePage['sections']>[number]
export type BlockOf<T extends Block['blockType']> = Extract<Block, { blockType: T }>

/** REQ-097: a page's first section block of one kind (each kind appears once in v15). */
export const blockOf = <B extends { blockType: string }, T extends B['blockType']>(
  page: { sections?: B[] | null },
  type: T,
) => page.sections?.find((b): b is Extract<B, { blockType: T }> => b.blockType === type)

/** A block as written for a save: Payload fills in its id and any words left out. */
export type NewBlock = {
  [T in Block['blockType']]: Partial<Omit<BlockOf<T>, 'blockType'>> & { blockType: T }
}[Block['blockType']]

/** REQ-093: a block or the hero is shown unless its "Show on page" switch is off. */
export const shown = (part: { show?: boolean | null } | null | undefined) =>
  Boolean(part) && part!.show !== false

/** REQ-093 (Q175a): the link names of the sections switched off. */
export const hiddenAnchors = (page: { sections?: Block[] | null }) =>
  new Set(
    (page.sections ?? [])
      .filter((b) => !shown(b))
      .map((b) => b.anchor)
      .filter((a): a is string => Boolean(a)), // REQ-104: a big photo may have no link name
  )

/** Whether a link jumps to a section switched off, like "/#team" or "#team". */
export const leadsToHidden = (link: string | null | undefined, hidden: Set<string>) => {
  const anchor = /^\/?#([^?#]+)$/.exec(link?.trim() ?? '')?.[1]
  return Boolean(anchor && hidden.has(anchor))
}

/**
 * REQ-104 (Q209a, Q213a): how the hero looks. With an image or video it is a photo hero;
 * without, it is plain on its background. The header sits over it, see-through, when the
 * hero is shown and dark: a photo, or the green background.
 */
export const heroLook = (
  hero: { show?: boolean | null; media?: unknown; background?: string | null } | null | undefined,
) => {
  const photo = Boolean(hero?.media)
  const green = !photo && hero?.background === 'green'
  return { photo, green, headerOver: shown(hero) && (photo || green) }
}
