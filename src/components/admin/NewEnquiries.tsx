import Link from 'next/link'
import type { Payload } from 'payload'

import { countNewEnquiries, newEnquiriesLink, newEnquiriesText } from './newEnquiries'

/** ADR-0056 Q124: at the top of the admin home page, the number of New enquiries. */
export const NewEnquiries = async ({ payload }: { payload: Payload }) => {
  const count = await countNewEnquiries(payload)
  return (
    <Link
      className={`new-enquiries${count ? ' new-enquiries--waiting' : ''}`}
      href={newEnquiriesLink(payload.config.routes.admin)}
    >
      <strong className="new-enquiries__count">{count}</strong>
      <span>{newEnquiriesText(count)}</span>
    </Link>
  )
}
