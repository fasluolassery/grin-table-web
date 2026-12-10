'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

import { pageLink } from '../format'

/** REQ-100: an editor's link in a server-drawn part of the frame, right on any page. */
export function PageLink({ link, children }: { link: string; children?: ReactNode }) {
  return <a href={pageLink(link, usePathname() === '/')}>{children}</a>
}
