import type { EnquiryBlock } from '@/payload-types'

import { PAGE_WORDS } from '@/globals/pageWords'

import { EnquiryForm } from '../components/EnquiryForm'
import { getList, type Site } from '../data'
import { telLink } from '../format'

/**
 * The enquiry form (REQ-087), its own block (ADR-0061 Q173a). Right after a Catering &
 * Banquets section it joins it, as in v15; anywhere else it is a section of its own.
 */
export async function Enquiry({ site, block }: { site: Site; block: EnquiryBlock }) {
  if (!block.heading) return null
  const [guests, cateringOccasions, banquetOccasions] = await Promise.all([
    getList('guest-ranges'),
    getList('catering-occasions'),
    getList('banquet-occasions'),
  ])
  const phone = site.location?.phones?.[0]
  return (
    <section className="events ev ev-form" aria-labelledby="enq-title">
      <div className="wrap">
        <EnquiryForm
          id={block.anchor}
          heading={block.heading}
          intro={block.intro}
          words={{ ...PAGE_WORDS.enquiry, ...block.words }}
          required={{
            eventDate: block.required?.eventDate ?? true,
            guests: block.required?.guests ?? true,
            occasion: block.required?.occasion ?? true,
            venue: block.required?.venue ?? false,
          }}
          questions={(block.questions ?? []).map((q) => ({
            id: q.id!,
            question: q.question,
            kind: q.kind,
            forms: q.forms ?? [],
            required: Boolean(q.required),
            options: (q.options ?? []).map((o) => o.option),
          }))}
          guests={guests}
          cateringOccasions={cateringOccasions}
          banquetOccasions={banquetOccasions}
          phone={phone ? { text: phone, href: telLink(phone) } : undefined}
        />
      </div>
    </section>
  )
}
