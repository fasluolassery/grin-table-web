import type { Field } from 'payload'

import { closedRows } from './closed'
import { LINK_CHECK, siteLink } from './validators'

export const BUTTON_LABEL_MAX = 30

/**
 * REQ-094 (ADR-0061 Q165a): how a button looks. Logic values: each maps to the page's
 * own button styles, so they live in code.
 */
export const BUTTON_STYLES = [
  { label: 'Filled', value: 'filled' },
  { label: 'Outline', value: 'outline' },
  { label: 'Text link', value: 'text' },
] as const
export type ButtonStyle = (typeof BUTTON_STYLES)[number]['value']

/**
 * REQ-094: a spot's buttons, in order: words, where it goes and a style. Each spot has a
 * maximum, so the design can't break (Q178a). No rows: no buttons.
 */
export const buttonsField = ({
  name = 'buttons',
  label = 'Buttons',
  maxRows,
  description,
}: {
  name?: string
  label?: string
  maxRows: number
  description: string
}): Field => ({
  name,
  label,
  type: 'array',
  maxRows,
  labels: { singular: 'Button', plural: 'Buttons' },
  admin: { description, ...closedRows('button', 'Button') },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'label',
          label: 'Words',
          type: 'text',
          required: true,
          maxLength: BUTTON_LABEL_MAX,
        },
        {
          name: 'link',
          label: 'Goes to',
          type: 'text',
          required: true,
          validate: siteLink,
          admin: {
            description: 'A page on this site, like /#events, https://…, or tel:…',
            components: { afterInput: [LINK_CHECK] }, // REQ-103
          },
        },
        {
          name: 'style',
          label: 'Style',
          type: 'select',
          required: true,
          defaultValue: 'filled',
          options: BUTTON_STYLES.map((s) => ({ ...s })),
        },
      ],
    },
  ],
})
