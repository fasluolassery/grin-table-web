import type { NumberFieldSingleValidation } from 'payload'
import { number } from 'payload/shared'

/**
 * Payload's own number checks (required, min, max), plus: must be a whole number.
 * A custom validate replaces the default, so the default is called first.
 */
export const wholeNumber =
  (label: string): NumberFieldSingleValidation =>
  async (value, options) => {
    const base = await number(value, options)
    if (base !== true) return base
    if (value == null || Number.isInteger(value)) return true
    return `${label} must be a whole number.`
  }
