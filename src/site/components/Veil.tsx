import type { Media } from '@/payload-types'

/** v15's opening animation: the emblem and a rule, lifted away like a curtain (CSS runs it). */
export function Veil({ emblem }: { emblem: Media }) {
  return (
    <div className="veil" aria-hidden="true">
      <div className="veil-mark">
        <img className="veil-emblem" src={emblem.url!} alt="" />
        <span className="veil-rule" />
      </div>
    </div>
  )
}
