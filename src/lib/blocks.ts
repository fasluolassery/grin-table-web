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
