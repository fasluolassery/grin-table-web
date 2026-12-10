import type { Field, TextFieldSingleValidation } from 'payload'
import { text } from 'payload/shared'

/**
 * REQ-081 (ADR-0060 Q143b, Q146a): the page's built-in words, editable in Home page
 * settings. Each starts as v15's wording (Jafer's page, 9 Dec 2026); `{field}` and
 * `{count}` are filled in by the page. Wording marked NEW has no v15 original.
 */
export const PAGE_WORDS = {
  shared: {
    skipLink: 'Skip to content',
    homeLink: 'GrinTable, home',
    menuName: 'Primary',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    previous: 'Previous',
    next: 'Next',
    of: 'of',
    swipeHint: 'swipe or use the arrow keys',
    carousel: 'carousel',
    playVideo: 'Play video',
    pauseVideo: 'Pause video',
    everyDay: 'Every day',
    until: 'to',
    midnight: 'midnight',
    footerVisit: 'Visit',
    footerHours: 'Hours',
    footerExplore: 'Explore',
    footerContact: 'Contact',
    getDirections: 'Get directions',
    quickActions: 'Quick actions',
    directions: 'Directions',
    call: 'Call',
  },
  dishes: { item: 'Dish' },
  restaurant: {
    item: 'Photo',
    photosName: 'The Restaurant, outdoors and indoors',
    open: 'Open',
    findUs: 'Find us',
    follow: 'Follow',
  },
  events: {
    videoItem: 'Video',
    videosName: 'Event videos',
    withSound: 'full video with sound',
    playForSound: 'press play for sound',
    photoItem: 'Photo',
    photosName: 'Catering and banquet photos',
  },
  enquiry: {
    typeQuestion: 'I’m enquiring about',
    catering: 'Catering',
    banquet: 'Banquet Booking',
    showingCatering: 'Showing catering fields',
    showingBanquet: 'Showing banquet booking fields',
    eventDate: 'Event date',
    datePlaceholder: 'e.g. 3 Apr 2027',
    openCalendar: 'Open calendar for event date',
    chooseDate: 'Choose a date',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    dateError: 'Use a date like 3 Apr 2027',
    guests: 'Guests',
    choose: 'Select',
    occasion: 'Occasion',
    venue: 'Venue or area',
    optional: '(optional)',
    name: 'Name',
    mobile: 'Mobile',
    mobilePlaceholder: '10-digit mobile',
    submitCatering: 'Enquire for Catering',
    submitBanquet: 'Enquire for Banquet Booking',
    callPrompt: 'Prefer to call?',
    missing: 'Please add {field}.',
    checkOne: 'Please check one field.',
    checkMany: 'Please check {count} fields.',
    thanks: 'Thank you. Our events team will call you back.', // NEW
    sendFailed: 'Sorry, it didn’t send. Please try again, or call us.', // NEW
    tooMany: 'Too many enquiries from this connection. Please call us instead.', // NEW
    // REQ-091 (Q159a): the server's checks, also shown next to their field.
    mobileInvalid: 'Enter a 10-digit Indian mobile number, for example 95264 48899.',
    dateMissing: 'Pick the event date.',
    dateTooEarly: 'Pick today or a later date.',
    occasionMissing: 'Pick the occasion.',
    // REQ-093 (Q176a): an enquiry sent from an open tab after the form was switched off
    formOff: 'We aren’t taking enquiries here right now. Please call us.',
    // REQ-095: answers to extra questions
    questionMissing: 'Please answer this question.',
    numberInvalid: 'Enter a number, like 120.',
    answerInvalid: 'Please check this answer.',
  },
  team: { item: 'Photo', photosName: 'People behind the scenes at GrinTable' },
} as const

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
