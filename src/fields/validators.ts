/**
 * Small checks shared by content fields. Each one calls Payload's own validator first,
 * because a custom validate replaces the default (required, min, maxLength…).
 */
import type {
  CollectionSlug,
  RelationshipFieldValidation,
  TextFieldManyValidation,
  TextFieldSingleValidation,
} from 'payload'
import { relationship, text } from 'payload/shared'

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

const SITE_PATH_PATTERN = /^\/[^\s]*$/

const PHONE_LINK_PATTERN = /^tel:\+?[0-9]{7,15}$/

/**
 * A page on this site (/#careers, /privacy), a full web address, or a phone link
 * (tel:+919526448899). REQ-046, REQ-060.
 */
/** REQ-103 (Q250a): the warning shown under every field that takes a link on this site. */
export const LINK_CHECK = '@/components/admin/LinkCheck#LinkCheck'

export const siteLink: TextFieldSingleValidation = async (value, options) => {
  const base = await text(value, options)
  if (base !== true) return base
  if (
    !value ||
    SITE_PATH_PATTERN.test(value) ||
    URL_PATTERN.test(value) ||
    PHONE_LINK_PATTERN.test(value)
  )
    return true
  return 'Use a page on this site (/#careers or /#catering), a web address starting with https://, or a phone link like tel:+919526448899'
}

export const phone: TextFieldSingleValidation = async (value, options) => {
  const base = await text(value, options)
  if (base !== true) return base
  if (!value || PHONE_PATTERN.test(value)) return true
  return 'Use digits and spaces, for example +91 95264 48899.'
}

/** REQ-109: an Indian PIN code, six digits. */
export const PIN_PATTERN = /^[1-9][0-9]{5}$/

/** REQ-109, REQ-111: an empty PIN code is fine; a filled one is six digits. */
export const pinCode: TextFieldSingleValidation = async (value, options) => {
  const base = await text(value, options)
  if (base !== true) return base
  if (!value || PIN_PATTERN.test(value.trim())) return true
  return 'Use the six-digit PIN code, for example 679322.'
}

/** REQ-111: each phone number in digits and spaces. */
export const phones: TextFieldManyValidation = async (value) => {
  const list = (Array.isArray(value) ? value : []).filter((v) => v?.trim())
  const bad = list.find((v) => !PHONE_PATTERN.test(v))
  if (bad) return `"${bad}": use digits and spaces, for example +91 95264 48899.`
  return true
}

/**
 * Every picked item must exist (REQ-042, and the older relationship fields).
 * Payload's own check only looks at the id's format, so an id that doesn't exist
 * would otherwise be saved. Works for single and multiple picks.
 */
export const existsIn =
  (collection: CollectionSlug, label: string): RelationshipFieldValidation =>
  async (value, options) => {
    const base = await relationship(value, options)
    if (base !== true) return base
    const refs = (Array.isArray(value) ? value : [value])
      .map((v) => (typeof v === 'object' && v !== null && 'value' in v ? v.value : v))
      .map((v) =>
        typeof v === 'object' && v !== null && 'id' in v ? (v as { id: unknown }).id : v,
      )
      .filter((v) => v !== null && v !== undefined && v !== '')
      .map(String)
    const unique = [...new Set(refs)]
    if (unique.length === 0) return true
    const { totalDocs } = await options.req.payload.count({
      collection,
      where: { id: { in: unique } },
      overrideAccess: true,
      req: options.req,
    })
    return totalDocs === unique.length ? true : `Pick an item from the ${label} list.`
  }
