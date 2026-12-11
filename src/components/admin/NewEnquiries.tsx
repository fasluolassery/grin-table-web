import Link from 'next/link'
import type { Payload } from 'payload'

import {
  allEnquiriesLink,
  countNewEnquiries,
  newEnquiriesLink,
  newEnquiriesText,
} from './newEnquiries'

/**
 * ADR-0056 Q124: at the top of the admin home page, the number of New enquiries, and (Q260a,
 * Q261a) a link to all of them, since the home page has no Enquiries card of its own.
 */
export const NewEnquiries = async ({ payload }: { payload: Payload }) => {
  const count = await countNewEnquiries(payload)
  const admin = payload.config.routes.admin
  return (
    <div className="new-enquiries-row">
      <Link
        className={`new-enquiries${count ? ' new-enquiries--waiting' : ''}`}
        href={newEnquiriesLink(admin)}
      >
        <strong className="new-enquiries__count">{count}</strong>
        <span>{newEnquiriesText(count)}</span>
      </Link>
      <Link className="new-enquiries__all" href={allEnquiriesLink(admin)}>
        All enquiries
      </Link>
    </div>
  )
}
