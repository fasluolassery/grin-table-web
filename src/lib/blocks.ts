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
  new Set((page.sections ?? []).filter((b) => !shown(b)).map((b) => b.anchor))

/** Whether a link jumps to a section switched off, like "/#team" or "#team". */
export const leadsToHidden = (link: string | null | undefined, hidden: Set<string>) => {
  const anchor = /^\/?#([^?#]+)$/.exec(link?.trim() ?? '')?.[1]
  return Boolean(anchor && hidden.has(anchor))
}
