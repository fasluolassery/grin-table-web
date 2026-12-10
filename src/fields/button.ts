import type { Field, TextFieldSingleValidation } from 'payload'
import { text } from 'payload/shared'

import { closedGroup } from './closed'
import { siteLink } from './validators'

export const BUTTON_LABEL_MAX = 30

/** REQ-047: a button shows only when it has both words and a link. */
const bothOrNeither =
  (other: 'label' | 'link', message: string): TextFieldSingleValidation =>
  async (value, options) => {
    const button = (options.siblingData ?? {}) as Record<string, unknown>
    const otherValue = typeof button[other] === 'string' ? (button[other] as string).trim() : ''
    if (!value?.trim() && otherValue) return message
    // Keep Payload's own checks (maxLength) and, for the link, the link format.
    return other === 'label' ? siteLink(value, options) : text(value, options)
  }

/** A button: its words and where it goes. Leave both empty to hide it. */
export const buttonField = ({
  name,
  label,
  description,
}: {
  name: string
  label: string
  description?: string
}): Field =>
  closedGroup({
    name,
    label,
    type: 'group',
    admin: { description: description ?? 'Leave both empty to hide it.' },
    fields: [
      {
        type: 'row',
        fields: [
          {
            name: 'label',
            label: 'Words',
            type: 'text',
            maxLength: BUTTON_LABEL_MAX,
            validate: bothOrNeither('link', 'Add the words for the button, or clear its link.'),
          },
          {
            name: 'link',
            label: 'Goes to',
            type: 'text',
            validate: bothOrNeither('label', 'Add where the button goes, or clear its words.'),
          },
        ],
      },
    ],
  })
