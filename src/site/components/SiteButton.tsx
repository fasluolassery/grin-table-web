import type { ButtonStyle } from '@/fields/button'

import { pageLink } from '../format'

export type Button = { label: string; link: string; style?: ButtonStyle | null }

/** REQ-094: each style uses one of v15's own button looks. */
const LOOK: Record<ButtonStyle, string> = {
  filled: 'btn btn-primary',
  outline: 'btn btn-outline',
  text: 'text-link',
}

/**
 * One editor-made button, in its chosen style. `className` fits a filled or outline button
 * to its spot; `textClassName` does the same for a text link.
 */
export function SiteButton({
  button,
  className,
  textClassName,
  onHome = true,
  ...rest
}: { button: Button; className?: string; textClassName?: string; onHome?: boolean } & Record<
  `data-${string}`,
  boolean
>) {
  const style = button.style ?? 'filled'
  return (
    <a
      className={[LOOK[style], style === 'text' ? textClassName : className]
        .filter(Boolean)
        .join(' ')}
      href={pageLink(button.link, onHome)}
      {...rest}
    >
      {button.label}
      {style === 'text' && (
        <>
          {' '}
          <span aria-hidden="true">→</span>
        </>
      )}
    </a>
  )
}
