'use client'

import { type FormEvent, useRef, useState } from 'react'

import { ANSWER_MAX, EXTRA_FIELD, type QuestionKind, TRAP_FIELD } from '@/lib/enquiryForm'

import { DateField, type DateWords, parseDate } from './DateField'

type Option = { id: string; name: string }
type Type = 'catering' | 'banquet'

export type EnquiryWords = DateWords & {
  typeQuestion: string
  catering: string
  banquet: string
  showingCatering: string
  showingBanquet: string
  eventDate: string
  guests: string
  choose: string
  occasion: string
  venue: string
  optional: string
  name: string
  mobile: string
  mobilePlaceholder: string
  submitCatering: string
  submitBanquet: string
  callPrompt: string
  missing: string
  checkOne: string
  checkMany: string
  thanks: string
  sendFailed: string
  tooMany: string
  formOff: string
  questionMissing: string
  numberInvalid: string
}

/** REQ-095: which core answers are required (Q179a). */
export type RequiredAnswers = {
  eventDate: boolean
  guests: boolean
  occasion: boolean
  venue: boolean
}

/** REQ-095: an extra question, as the editors set it. */
export type Question = {
  id: string
  question: string
  kind: QuestionKind
  forms: Type[]
  required: boolean
  options: string[]
}

type Props = {
  /** The form's link name (REQ-097), so links like /#enquiry jump to it. */
  id: string
  heading: string
  intro: string
  words: EnquiryWords
  guests: Option[]
  cateringOccasions: Option[]
  banquetOccasions: Option[]
  required: RequiredAnswers
  questions: Question[]
  phone?: { text: string; href: string }
}

/** The server's field names, and the form field each one's error belongs to. */
const FIELD_OF: Record<string, string> = {
  eventDate: 'e-date',
  guests: 'e-guests',
  cateringOccasion: 'c-occasion',
  banquetOccasion: 'b-occasion',
  venue: 'c-venue',
  name: 'e-name',
  mobile: 'e-phone',
}

/** The event day, at noon in India, so it is the same day wherever it is read. */
const indiaNoon = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T12:00:00+05:30`

const Req = () => (
  <span className="req" aria-hidden="true">
    *
  </span>
)

/** REQ-095: a star for a required answer, "(optional)" otherwise, as in v15. */
const Mark = ({ on, words }: { on: boolean; words: { optional: string } }) =>
  on ? <Req /> : <span className="opt">{words.optional}</span>

type ErrProps = {
  'aria-describedby': string
  'aria-invalid': true | undefined
  onInput: () => void
}

/**
 * REQ-095 (Q180a, Q181a): one extra question, drawn by its kind. Questions for the other
 * type stay in place but hidden and switched off, like v15's two panels.
 */
function ExtraQuestion({
  q,
  off,
  words,
  choose,
  err,
  errLine,
}: {
  q: Question
  off: boolean
  words: { optional: string }
  choose: string
  err: (id: string) => ErrProps
  errLine: (id: string) => React.ReactNode
}) {
  const id = `x-${q.id}`
  const common = { id, name: id, required: q.required, disabled: off, ...err(id) }
  let input: React.ReactNode
  switch (q.kind) {
    case 'long':
      input = <textarea rows={4} maxLength={ANSWER_MAX.long} {...common} />
      break
    case 'number':
      input = (
        <input
          type="text"
          inputMode="decimal"
          pattern="[0-9]+([.][0-9]+)?"
          maxLength={ANSWER_MAX.number}
          data-kind="number"
          {...common}
        />
      )
      break
    case 'dropdown':
      input = (
        <select {...common}>
          <option value="">{choose}</option>
          {q.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      )
      break
    case 'date':
      input = <input type="date" {...common} />
      break
    default:
      input = <input type="text" maxLength={ANSWER_MAX.short} {...common} />
  }
  return (
    <div className={`field${q.kind === 'long' ? ' field--wide' : ''}`} hidden={off}>
      <label htmlFor={id}>
        {q.question} <Mark on={q.required} words={words} />
      </label>
      {input}
      {errLine(id)}
    </div>
  )
}

/**
 * REQ-087: v15's enquiry form, sending to /api/enquiries. The choices come from the CMS
 * lists; v15's checks run first, then the server's errors show next to their field.
 */
export function EnquiryForm({
  id,
  heading,
  intro,
  words,
  guests,
  cateringOccasions,
  banquetOccasions,
  required,
  questions,
  phone,
}: Props) {
  const form = useRef<HTMLFormElement>(null)
  const [type, setType] = useState<Type>('catering')
  const [announce, setAnnounce] = useState('')
  const [date, setDate] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState('')
  /** REQ-126 (sampler 23): the enquiry went through, so a tick pops in by the thank-you. */
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  /** REQ-095 (Q180a): the extra questions on this type's form. */
  const mine = questions.filter((q) => q.forms.includes(type))

  const clear = (id: string) =>
    setErrors((all) => {
      if (!(id in all)) return all
      const { [id]: _gone, ...rest } = all
      return rest
    })
  const err = (id: string) => ({
    'aria-describedby': `${id}-err`,
    'aria-invalid': id in errors || undefined,
    onInput: () => clear(id),
  })
  const errLine = (id: string) => (
    <p className="field-err" id={`${id}-err`} hidden={!errors[id]}>
      {errors[id]}
    </p>
  )
  const showProblems = (found: Record<string, string>) => {
    setErrors(found)
    const count = Object.keys(found).length
    setStatus(count === 1 ? words.checkOne : words.checkMany.replace('{count}', String(count)))
    const first = form.current?.querySelector<HTMLElement>(`#${Object.keys(found)[0]}`)
    first?.focus()
    // REQ-126 (sampler 22): each field to fix shakes gently, once per try (enquiry.css).
    requestAnimationFrame(() =>
      form.current?.querySelectorAll<HTMLElement>('[aria-invalid="true"]').forEach((el) => {
        el.classList.remove('is-shaking')
        void el.offsetWidth // restart the shake when the same field is wrong again
        el.classList.add('is-shaking')
        el.addEventListener('animationend', () => el.classList.remove('is-shaking'), {
          once: true,
        })
      }),
    )
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = e.currentTarget
    // v15's checks: every required field that is shown, then the browser's own rules
    // for anything filled in (REQ-095: optional fields too).
    const found: Record<string, string> = {}
    f.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      '.field input, .field select, .field textarea',
    ).forEach((el) => {
      if (el.disabled || !el.id) return
      const label = f.querySelector(`label[for="${el.id}"]`)?.firstChild?.textContent?.trim()
      if (!el.value.trim()) {
        if (!el.required) return
        found[el.id] = el.id.startsWith('x-')
          ? words.questionMissing
          : words.missing.replace('{field}', (label ?? '').toLowerCase())
      } else if (el.id === 'e-date' && !parseDate(el.value)) found[el.id] = words.dateError
      else if (!el.checkValidity())
        found[el.id] = el.dataset.kind === 'number' ? words.numberInvalid : el.validationMessage
    })
    if (Object.keys(found).length) return showProblems(found)

    const data = new FormData(f)
    const field = (name: string) => String(data.get(name) ?? '').trim()
    const body: Record<string, unknown> = {
      type,
      name: field('name'),
      mobile: `+91 ${field('phone')}`,
      [TRAP_FIELD]: field(TRAP_FIELD),
    }
    // REQ-095: optional answers left empty are simply not sent.
    if (date.trim()) body.eventDate = indiaNoon(parseDate(date)!)
    if (field('guests')) body.guests = field('guests')
    const occasion = field('occasion')
    if (occasion) body[type === 'catering' ? 'cateringOccasion' : 'banquetOccasion'] = occasion
    if (type === 'catering' && field('venue')) body.venue = field('venue')
    body[EXTRA_FIELD] = Object.fromEntries(
      mine.flatMap((q) => (field(`x-${q.id}`) ? [[q.id, field(`x-${q.id}`)]] : [])),
    )

    setSending(true)
    setStatus('')
    setSent(false)
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (res.ok) {
        f.reset()
        setDate('')
        setErrors({})
        setStatus(words.thanks)
        setSent(true)
        return
      }
      if (res.status === 429) return setStatus(words.tooMany)
      if (res.status === 403) return setStatus(words.formOff) // REQ-093: switched off meanwhile
      // A field the server turned down: show its message next to that field.
      const json = (await res.json().catch(() => null)) as {
        errors?: { data?: { errors?: { path: string; message: string }[] } }[]
      } | null
      const fromServer: Record<string, string> = {}
      for (const { path, message } of json?.errors?.[0]?.data?.errors ?? []) {
        // REQ-095: an extra question's error comes back as extra.<its id>
        const id = path.startsWith(`${EXTRA_FIELD}.`)
          ? `x-${path.slice(EXTRA_FIELD.length + 1)}`
          : FIELD_OF[path]
        if (id) fromServer[id] = message
      }
      if (Object.keys(fromServer).length) showProblems(fromServer)
      else setStatus(words.sendFailed)
    } catch {
      setStatus(words.sendFailed)
    } finally {
      setSending(false)
    }
  }

  const choose = (next: Type) => {
    setType(next)
    setStatus('')
    setAnnounce(next === 'banquet' ? words.showingBanquet : words.showingCatering)
  }
  const options = (list: Option[]) => [
    <option key="" value="">
      {words.choose}
    </option>,
    ...list.map((o) => (
      <option key={o.id} value={o.id}>
        {o.name}
      </option>
    )),
  ]

  return (
    <form
      ref={form}
      className="enq"
      id={id}
      data-enquiry
      aria-labelledby="enq-title"
      noValidate
      onSubmit={onSubmit}
    >
      <div className="enq-head" data-lines>
        <h3 className="enq-title" id="enq-title">
          {heading}
        </h3>
        <p className="enq-sub">{intro}</p>
      </div>
      <fieldset className="seg">
        <legend className="seg-legend">{words.typeQuestion}</legend>
        <div className="seg-opts">
          {(['catering', 'banquet'] as const).map((t) => (
            <label key={t} className="seg-opt">
              <input
                type="radio"
                name="type"
                value={t}
                checked={type === t}
                aria-controls={`enq-${t}`}
                onChange={() => choose(t)}
              />
              <span>{words[t]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="visually-hidden" aria-live="polite">
        {announce}
      </p>
      <div className="enq-grid">
        <div className="field">
          <label htmlFor="e-date">
            {words.eventDate} <Mark on={required.eventDate} words={words} />
          </label>
          <DateField
            id="e-date"
            name="date"
            words={words}
            value={date}
            onChange={(v) => {
              setDate(v)
              clear('e-date')
            }}
            onInvalid={(message) =>
              message ? setErrors((all) => ({ ...all, 'e-date': message })) : clear('e-date')
            }
            errorId="e-date-err"
            invalid={'e-date' in errors}
            required={required.eventDate}
          />
          {errLine('e-date')}
        </div>
        <div className="field">
          <label htmlFor="e-guests">
            {words.guests} <Mark on={required.guests} words={words} />
          </label>
          <select id="e-guests" name="guests" required={required.guests} {...err('e-guests')}>
            {options(guests)}
          </select>
          {errLine('e-guests')}
        </div>
      </div>
      <div className="enq-panel" id="enq-catering" hidden={type !== 'catering'}>
        <div className="enq-grid">
          <div className="field">
            <label htmlFor="c-occasion">
              {words.occasion} <Mark on={required.occasion} words={words} />
            </label>
            <select
              id="c-occasion"
              name="occasion"
              required={required.occasion}
              disabled={type !== 'catering'}
              {...err('c-occasion')}
            >
              {options(cateringOccasions)}
            </select>
            {errLine('c-occasion')}
          </div>
          <div className="field">
            <label htmlFor="c-venue">
              {words.venue} <Mark on={required.venue} words={words} />
            </label>
            <input
              id="c-venue"
              name="venue"
              type="text"
              autoComplete="off"
              maxLength={120}
              required={required.venue}
              disabled={type !== 'catering'}
              {...err('c-venue')}
            />
            {errLine('c-venue')}
          </div>
        </div>
      </div>
      <div className="enq-panel" id="enq-banquet" hidden={type !== 'banquet'}>
        <div className="enq-grid">
          <div className="field">
            <label htmlFor="b-occasion">
              {words.occasion} <Mark on={required.occasion} words={words} />
            </label>
            <select
              id="b-occasion"
              name="occasion"
              required={required.occasion}
              disabled={type !== 'banquet'}
              {...err('b-occasion')}
            >
              {options(banquetOccasions)}
            </select>
            {errLine('b-occasion')}
          </div>
        </div>
      </div>
      {questions.length > 0 && (
        <div className="enq-grid">
          {questions.map((q) => (
            <ExtraQuestion
              key={q.id}
              q={q}
              off={!q.forms.includes(type)}
              words={words}
              choose={words.choose}
              err={err}
              errLine={errLine}
            />
          ))}
        </div>
      )}
      <div className="enq-grid">
        <div className="field">
          <label htmlFor="e-name">
            {words.name} <Req />
          </label>
          <input
            id="e-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={80}
            {...err('e-name')}
          />
          {errLine('e-name')}
        </div>
        <div className="field">
          <label htmlFor="e-phone">
            {words.mobile} <Req />
          </label>
          <div className="phone-wrap">
            <span className="phone-prefix" aria-hidden="true">
              +91
            </span>
            <input
              id="e-phone"
              name="phone"
              type="tel"
              autoComplete="tel-national"
              inputMode="tel"
              placeholder={words.mobilePlaceholder}
              required
              pattern="[0-9 ]{10,12}"
              {...err('e-phone')}
            />
          </div>
          {errLine('e-phone')}
        </div>
      </div>
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="enq-trap">{TRAP_FIELD}</label>
        <input id="enq-trap" name={TRAP_FIELD} type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="enq-foot">
        <button className="btn btn-primary btn-lg" type="submit" disabled={sending}>
          {type === 'banquet' ? words.submitBanquet : words.submitCatering}
        </button>
        {phone && (
          <p className="enq-call">
            {words.callPrompt}{' '}
            <a className="phone-link" href={phone.href}>
              {phone.text}
            </a>
          </p>
        )}
      </div>
      <p className="booking-status" role="status">
        {sent && <span className="sent-tick" aria-hidden="true" />}
        {status}
      </p>
    </form>
  )
}
