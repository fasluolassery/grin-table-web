import type { HomePage as Page } from '@/payload-types'
import { shown } from '@/lib/blocks'
import { getSite, type Site } from '@/site/data'
import { Dishes } from '@/site/sections/Dishes'
import { Enquiry } from '@/site/sections/Enquiry'
import { Events } from '@/site/sections/Events'
import { Hero } from '@/site/sections/Hero'
import { Restaurant } from '@/site/sections/Restaurant'
import { BigPhoto } from '@/site/sections/BigPhoto'
import { Careers, Team } from '@/site/sections/Team'

type Block = NonNullable<Page['sections']>[number]

/** REQ-097: each block, drawn by its own section. */
function Section({ site, block }: { site: Site; block: Block }) {
  switch (block.blockType) {
    case 'dishes':
      return <Dishes site={site} block={block} />
    case 'restaurant':
      return <Restaurant site={site} block={block} />
    case 'events':
      return <Events site={site} block={block} />
    case 'enquiry':
      return <Enquiry site={site} block={block} />
    case 'team':
      return <Team site={site} block={block} />
    case 'careers':
      return <Careers block={block} />
    case 'photo':
      return <BigPhoto block={block} />
  }
}

/** ADR-0060, ADR-0061: the hero, then the sections in the editors' order; switched-off ones left out (REQ-093). */
export default async function HomePage() {
  const site = await getSite()
  return (
    <>
      {shown(site.page.hero) && <Hero site={site} />}
      {site.page.sections?.filter(shown).map((block) => (
        <Section key={block.id} site={site} block={block} />
      ))}
    </>
  )
}
