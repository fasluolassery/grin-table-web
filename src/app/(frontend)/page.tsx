import { getSite } from '@/site/data'
import { Dishes } from '@/site/sections/Dishes'
import { Events } from '@/site/sections/Events'
import { Hero } from '@/site/sections/Hero'
import { Restaurant } from '@/site/sections/Restaurant'

/** ADR-0060: the home page, in v15's order. More sections follow (#94 to #98). */
export default async function HomePage() {
  const site = await getSite()
  return (
    <>
      <Hero site={site} />
      <Dishes site={site} />
      <Restaurant site={site} />
      <Events site={site} />
    </>
  )
}
