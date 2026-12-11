'use client'

import { Link, NavGroup, useAuth, useConfig } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import { formatAdminURL } from 'payload/shared'

import { MENU } from '@/lib/menu'

type Props = { first: readonly string[]; dropdowns: readonly string[] }

/**
 * REQ-115 (ADR-0062 Q258a): the menu's last group, Settings: the media library and staff
 * accounts, then the dropdown lists folded under "Dropdown choices". It opens by itself while
 * one of them is being edited. Each link looks and behaves like the CMS's own menu links.
 */
export function SettingsNav({ first, dropdowns }: Props) {
  const pathname = usePathname()
  const { config } = useConfig()
  const { permissions } = useAuth()
  const adminRoute = config.routes.admin

  const item = (slug: string) => {
    const collection = config.collections.find((c) => c.slug === slug)
    const canRead = permissions?.collections?.[slug]?.read
    if (!collection || !canRead) return null
    const href = formatAdminURL({ adminRoute, path: `/collections/${slug}` })
    const active = pathname.startsWith(href) && ['/', undefined].includes(pathname[href.length])
    const plural = collection.labels.plural as unknown // plain text here (no translations)
    const label = typeof plural === 'string' ? plural : slug
    return { slug, href, active, label }
  }
  const link = (i: NonNullable<ReturnType<typeof item>>) => {
    const label = (
      <>
        {i.active && <div className="nav__link-indicator" />}
        <span className="nav__link-label">{i.label}</span>
      </>
    )
    return pathname === i.href ? (
      <div key={i.slug} className="nav__link" id={`nav-${i.slug}`}>
        {label}
      </div>
    ) : (
      <Link key={i.slug} className="nav__link" href={i.href} id={`nav-${i.slug}`} prefetch={false}>
        {label}
      </Link>
    )
  }

  const main = first.map(item).filter((i) => i !== null)
  const lists = dropdowns.map(item).filter((i) => i !== null)
  if (!main.length && !lists.length) return null
  return (
    <NavGroup label={MENU.settings}>
      {main.map(link)}
      {lists.length > 0 && (
        <details className="settings-nav__dropdowns" open={lists.some((i) => i.active)}>
          <summary className="nav__link settings-nav__summary">
            <span className="nav__link-label">{MENU.dropdowns}</span>
          </summary>
          <div className="settings-nav__lists">{lists.map(link)}</div>
        </details>
      )}
    </NavGroup>
  )
}
