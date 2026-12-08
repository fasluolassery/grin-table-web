/**
 * Small checks shared by content fields. Each one calls Payload's own validator first,
 * because a custom validate replaces the default (required, min, maxLength…).
 */
import type {
  CollectionSlug,
  NumberFieldSingleValidation,
  RelationshipFieldSingleValidation,
  TextareaFieldValidation,
  TextFieldManyValidation,
  TextFieldSingleValidation,
} from 'payload'
import { number, relationship, text, textarea } from 'payload/shared'

const isOpen = (data: unknown) => (data as { status?: string } | undefined)?.status === 'open'
const REQUIRED_WHEN_OPEN = 'Required for an open location.'

/** 24-hour time, 00:00 to 23:59. REQ-031. */
export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
/** Digits and spaces, with an optional leading +. */
export const PHONE_PATTERN = /^\+?[0-9 ]{7,20}$/
const URL_PATTERN = /^https?:\/\/\S+$/

export const time: TextFieldSingleValidation = async (value, options) => {
  const base = await text(value, options)
  if (base !== true) return base
  if (!value || TIME_PATTERN.test(value)) return true
  return 'Use 24-hour time, for example 07:00 or 23:30.'
}

export const webAddress: TextFieldSingleValidation = async (value, options) => {
  const base = await text(value, options)
  if (base !== true) return base
  if (!value || URL_PATTERN.test(value)) return true
  return 'Use a full web address starting with https://'
}

export const phone: TextFieldSingleValidation = async (value, options) => {
  const base = await text(value, options)
  if (base !== true) return base
  if (!value || PHONE_PATTERN.test(value)) return true
  return 'Use digits and spaces, for example +91 95264 48899.'
}

/** Location fields that become required once the status is Open. REQ-030. */
export const textareaWhenOpen: TextareaFieldValidation = async (value, options) => {
  if (isOpen(options.data) && !value?.trim()) return REQUIRED_WHEN_OPEN
  return textarea(value, options)
}

export const webAddressWhenOpen: TextFieldSingleValidation = async (value, options) => {
  if (isOpen(options.data) && !value?.trim()) return REQUIRED_WHEN_OPEN
  return webAddress(value, options)
}

export const numberWhenOpen: NumberFieldSingleValidation = async (value, options) => {
  if (isOpen(options.data) && (value === null || value === undefined)) return REQUIRED_WHEN_OPEN
  return number(value, options)
}

export const phonesWhenOpen: TextFieldManyValidation = async (value, options) => {
  const list = (Array.isArray(value) ? value : []).filter((v) => v?.trim())
  if (isOpen(options.data) && list.length === 0)
    return 'An open location needs at least one phone number.'
  const bad = list.find((v) => !PHONE_PATTERN.test(v))
  if (bad) return `"${bad}": use digits and spaces, for example +91 95264 48899.`
  return true
}

/**
 * The picked item must exist in the list (REQ-042). Payload's own check only looks at
 * the id's format, so an id that isn't in the list would otherwise be saved.
 */
export const existsIn =
  (collection: CollectionSlug, label: string): RelationshipFieldSingleValidation =>
  async (value, options) => {
    const base = await relationship(value, options)
    if (base !== true) return base
    if (value === null || value === undefined || value === '') return true
    const id = typeof value === 'object' && 'value' in value ? value.value : value
    const ref =
      typeof id === 'object' && id !== null && 'id' in id ? (id as { id: unknown }).id : id
    const { totalDocs } = await options.req.payload.count({
      collection,
      where: { id: { equals: ref } },
      overrideAccess: true,
      req: options.req,
    })
    return totalDocs > 0 ? true : `Pick an item from the ${label} list.`
  }
