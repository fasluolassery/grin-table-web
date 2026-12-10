'use client'

import { createContext, useContext, type ReactNode } from 'react'

import type { HomePage } from '@/payload-types'
import { PAGE_WORDS } from '@/globals/pageWordsText'

type Words = Pick<HomePage['shared'], 'errorTitle' | 'errorText' | 'tryAgain' | 'backHome'>
type Frame = { words: Words; emblem: { url: string; alt: string } | null }

/** REQ-100 (Q238a): if nothing was handed down, the words each field starts with. */
const Context = createContext<Frame>({ words: PAGE_WORDS.shared, emblem: null })

/**
 * REQ-100 (Q238a): the CMS words the "something went wrong" page needs, handed down by the
 * page frame, since that page is drawn in the browser and can't read the CMS itself.
 */
export function FrameWords({ value, children }: { value: Frame; children?: ReactNode }) {
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export const useFrameWords = () => useContext(Context)
