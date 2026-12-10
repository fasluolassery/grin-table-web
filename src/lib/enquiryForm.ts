/**
 * What the CMS and the public enquiry form share, kept free of server code so the
 * browser can load it.
 */

/** The hidden trap field: people never see it, so only bots fill it in. */
export const TRAP_FIELD = 'website'

/**
 * REQ-095 (ADR-0061 Q166a): the kinds of extra question. Logic values: each decides how
 * the form draws the question and how the server checks its answer.
 */
export const QUESTION_KINDS = [
  { label: 'Short text', value: 'short' },
  { label: 'Long text', value: 'long' },
  { label: 'Number', value: 'number' },
  { label: 'Dropdown', value: 'dropdown' },
  { label: 'Date', value: 'date' },
] as const
export type QuestionKind = (typeof QUESTION_KINDS)[number]['value']

/** The most characters an answer can have, by kind. */
export const ANSWER_MAX: Record<QuestionKind, number> = {
  short: 200,
  long: 1000,
  number: 15,
  dropdown: 60,
  date: 10,
}

/** A whole or decimal number, like 120 or 2.5. */
export const NUMBER_PATTERN = /^\d+(\.\d+)?$/

/** Q183a: at most six extra questions, so the form stays short on phones. */
export const MAX_QUESTIONS = 6

/** Where a visitor's answers travel in the request, keyed by the question's id. */
export const EXTRA_FIELD = 'extra'
