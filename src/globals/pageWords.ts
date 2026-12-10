import type { Field, TextFieldSingleValidation } from 'payload'
import { text } from 'payload/shared'

import { PAGE_WORDS } from './pageWordsText'

export { PAGE_WORDS }

export type WordSection = keyof typeof PAGE_WORDS

/** Admin labels, where the field name alone isn't clear. */
const LABELS: Record<string, string> = {
  skipLink: 'Skip link (for keyboard users)',
  homeLink: 'Logo link (read aloud)',
  menuName: 'Menu name (read aloud)',
  of: '"of", as in "Dish 1 of 37"',
  swipeHint: 'Carousel hint (read aloud)',
  carousel: 'What a carousel is called (read aloud)',
  until: '"to", as in "11:30 am to 12:00 am"',
  midnight: 'Closing at 12:00 am, in the Restaurant section (as in "11:30 am to midnight")',
  item: 'Item word, as in "Dish 1 of 37"',
  videoItem: 'Video word, as in "Video 1 of 3"',
  photoItem: 'Photo word, as in "Photo 1 of 5"',
  photosName: 'Photos carousel name (read aloud)',
  videosName: 'Videos carousel name (read aloud)',
  withSound: 'After a video’s title (read aloud)',
  playForSound: 'After a video’s length',
  catering: 'Catering choice',
  banquet: 'Banquet choice',
  showingCatering: 'Read aloud when Catering is chosen',
  showingBanquet: 'Read aloud when Banquet is chosen',
  missing: 'Missing answer ({field} becomes the question, e.g. "Please add event date.")',
  checkOne: 'One answer to fix',
  checkMany: 'Several answers to fix ({count} becomes the number)',
  thanks: 'After sending',
  sendFailed: 'If sending fails',
  mobileInvalid: 'A mobile number that isn’t a 10-digit Indian mobile',
  dateMissing: 'No event date',
  dateTooEarly: 'An event date in the past',
  occasionMissing: 'No occasion',
  formOff: 'An enquiry sent after the form was switched off',
  questionMissing: 'A required extra question left empty',
  numberInvalid: 'An extra question’s answer that isn’t a number',
  answerInvalid:
    'An extra question’s answer that can’t be used (too long, or not one of the choices)',
  tooMany: 'After too many enquiries',
  notFoundTitle: 'Page not found: heading',
  notFoundText: 'Page not found: message',
  backHome: 'Page not found and error pages: button to the home page',
  errorTitle: 'Something went wrong: heading',
  errorText: 'Something went wrong: message',
  tryAgain: 'Something went wrong: button to load the page again',
  privacyLink: 'Footer link to the privacy page (shown once it is published)',
}

const PLACEHOLDERS = ['{field}', '{count}'] as const

/** A word must keep the `{field}` or `{count}` its default has. */
const keepsPlaceholders =
  (fallback: string): TextFieldSingleValidation =>
  (value, options) => {
    const base = text(value, options)
    if (base !== true) return base
    const lost = PLACEHOLDERS.filter((p) => fallback.includes(p) && !value?.includes(p))
    return lost.length ? `Keep ${lost.join(' and ')}: the page fills it in.` : true
  }

const sentence = (name: string) =>
  name.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())

/** The words of one section, folded away under "Built-in words". */
export const wordFields = (section: WordSection): Field[] =>
  Object.entries(PAGE_WORDS[section]).map(([name, fallback]) => ({
    name,
    label: LABELS[name] ?? sentence(name),
    type: 'text',
    required: true,
    maxLength: Math.max(40, fallback.length * 2),
    defaultValue: fallback,
    validate: keepsPlaceholders(fallback),
  }))

export const wordsGroup = (section: Exclude<WordSection, 'shared'>): Field => ({
  type: 'collapsible',
  label: 'Built-in words',
  admin: {
    initCollapsed: true,
    description: 'Words the page uses around this section, such as carousel buttons.',
  },
  fields: [{ name: 'words', type: 'group', label: false, fields: wordFields(section) }],
})
