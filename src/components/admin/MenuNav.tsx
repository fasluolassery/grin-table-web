'use client'

import { Link, NavGroup, useAuth, useConfig } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import { formatAdminURL } from 'payload/shared'

import { MENU } from '@/lib/menu'

type Item = { slug: string; href: string; active: boolean; label: string }

/** A menu link for each collection the signed-in user may read, as the CMS's own menu draws it. */
function useItems(slugs: readonly string[]): Item[] {
  const pathname = usePathname()
  const { config } = useConfig()
  const { permissions } = useAuth()
  const adminRoute = config.routes.admin
  return slugs.flatMap((slug) => {
    const collection = config.collections.find((c) => c.slug === slug)
    if (!collection || !permissions?.collections?.[slug]?.read) return []
    const href = formatAdminURL({ adminRoute, path: `/collections/${slug}` })
    const active = pathname.startsWith(href) && ['/', undefined].includes(pathname[href.length])
    const plural = collection.labels.plural as unknown // plain text here (no translations)
    return [{ slug, href, active, label: typeof plural === 'string' ? plural : slug }]
  })
}

function NavLink({ item }: { item: Item }) {
  const pathname = usePathname()
  const label = (
    <>
      {item.active && <div className="nav__link-indicator" />}
      <span className="nav__link-label">{item.label}</span>
    </>
  )
  return pathname === item.href ? (
    <div className="nav__link" id={`nav-${item.slug}`}>
      {label}
    </div>
  ) : (
    <Link className="nav__link" href={item.href} id={`nav-${item.slug}`} prefetch={false}>
      {label}
    </Link>
  )
}

/** REQ-115 (Q258a, Q261a): the daily job first: a link at the very top, with no heading. */
export function TopNav({ slugs }: { slugs: readonly string[] }) {
  const items = useItems(slugs)
  if (!items.length) return null
  return (
    <div className="menu-nav__top">
      {items.map((i) => (
        <NavLink key={i.slug} item={i} />
      ))}
    </div>
  )
}

/**
 * REQ-115 (ADR-0062 Q258a): the menu's last group, Settings: the media library and staff
 * accounts, then the dropdown lists folded under "Dropdown choices". It opens by itself while
 * one of them is being edited.
 */
export function SettingsNav({
  first,
  dropdowns,
}: {
  first: readonly string[]
  dropdowns: readonly string[]
}) {
  const main = useItems(first)
  const lists = useItems(dropdowns)
  if (!main.length && !lists.length) return null
  return (
    <NavGroup label={MENU.settings}>
      {main.map((i) => (
        <NavLink key={i.slug} item={i} />
      ))}
      {lists.length > 0 && (
        <details className="settings-nav__dropdowns" open={lists.some((i) => i.active)}>
          <summary className="nav__link settings-nav__summary">
            <span className="nav__link-label">{MENU.dropdowns}</span>
          </summary>
          <div className="settings-nav__lists">
            {lists.map((i) => (
              <NavLink key={i.slug} item={i} />
            ))}
          </div>
        </details>
      )}
    </NavGroup>
  )
}
