'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

type Photo = { src: string; alt: string }

/** One numbered candidate, with a stage that restarts on Replay. */
function Demo({
  n,
  name,
  note,
  today,
  replay = true,
  children,
}: {
  n: number
  name: string
  note: string
  today?: boolean
  replay?: boolean
  children: (run: number) => ReactNode
}) {
  const [run, setRun] = useState(0)
  return (
    <article className="ms-demo" id={`m${n}`}>
      <header className="ms-demo-head">
        <span className="ms-num">{n}</span>
        <div>
          <h3 className="ms-name">
            {name} {today && <span className="ms-today">on the site today</span>}
          </h3>
          <p className="ms-note">{note}</p>
        </div>
        {replay && (
          <button
            type="button"
            className="btn btn-outline ms-replay"
            onClick={() => setRun((r) => r + 1)}
          >
            Replay
          </button>
        )}
      </header>
      <div className="ms-stage" key={run}>
        {children(run)}
      </div>
    </article>
  )
}

function Group({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <section className="ms-group">
      <header className="section-head">
        <h2 className="h2">{title}</h2>
        <p className="lead">{intro}</p>
      </header>
      <div className="ms-grid">{children}</div>
    </section>
  )
}

const Card = ({ photo, i }: { photo?: Photo; i: number }) =>
  photo ? (
    <img
      className="ms-photo"
      src={photo.src}
      alt={photo.alt}
      style={{ '--i': i } as React.CSSProperties}
    />
  ) : (
    <div className="ms-photo ms-photo--blank" style={{ '--i': i } as React.CSSProperties} />
  )

const Heading = () => (
  <div className="section-head ms-head">
    <p className="label">Signature dishes</p>
    <h2 className="h2">Every meal is a memory.</h2>
    <p className="lead">Malabar specials, Arabic grills and North Indian curries.</p>
  </div>
)

/** 24: a header that hides while scrolling down and returns on the way up, in its own box. */
function HidingHeader() {
  const box = useRef<HTMLDivElement>(null)
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    let last = 0
    const on = () => {
      const y = el.scrollTop
      setHidden(y > last && y > 40)
      last = y
    }
    el.addEventListener('scroll', on, { passive: true })
    return () => el.removeEventListener('scroll', on)
  }, [])
  return (
    <div className="ms-scrollbox" ref={box}>
      <div className={`ms-bar ms-bar--hide${hidden ? ' is-hidden' : ''}`}>Grin Table</div>
      <p className="ms-filler">Scroll down in this box, then back up.</p>
    </div>
  )
}

function ShadowHeader() {
  const box = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const on = () => setScrolled(el.scrollTop > 8)
    el.addEventListener('scroll', on, { passive: true })
    return () => el.removeEventListener('scroll', on)
  }, [])
  return (
    <div className="ms-scrollbox" ref={box}>
      <div className={`ms-bar ms-bar--shadow${scrolled ? ' is-scrolled' : ''}`}>Grin Table</div>
      <p className="ms-filler">Scroll down in this box.</p>
    </div>
  )
}

function OpenClose({ kind }: { kind: 'menu' | 'popover-drop' | 'popover-scale' }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="ms-openclose">
      <button type="button" className="btn btn-primary" onClick={() => setOpen((o) => !o)}>
        {open ? 'Close' : 'Open'}
      </button>
      <div className={`ms-panel ms-panel--${kind}${open ? ' is-open' : ''}`}>
        <a className="ms-panel-link">Signature dishes</a>
        <a className="ms-panel-link">The restaurant</a>
        <a className="ms-panel-link">Catering &amp; banquets</a>
      </div>
    </div>
  )
}

function PageChange() {
  const [page, setPage] = useState<'home' | 'privacy'>('home')
  const swap = () => {
    const next = page === 'home' ? 'privacy' : 'home'
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
    if (doc.startViewTransition) doc.startViewTransition(() => setPage(next))
    else setPage(next)
  }
  return (
    <div className="ms-openclose">
      <button type="button" className="btn btn-primary" onClick={swap}>
        Go to the {page === 'home' ? 'privacy page' : 'home page'}
      </button>
      <div className="ms-page" style={{ viewTransitionName: 'ms-page' } as React.CSSProperties}>
        <p className="label">{page === 'home' ? 'Home' : 'Privacy'}</p>
        <p className="h3">
          {page === 'home' ? 'Every meal is a memory.' : 'How we use your details'}
        </p>
      </div>
    </div>
  )
}

function Field({ variant }: { variant: 'line' | 'error-slide' | 'error-shake' }) {
  const [bad, setBad] = useState(false)
  return (
    <div className={`field ms-field ms-field--${variant}${bad ? ' is-bad' : ''}`}>
      <label htmlFor={`ms-${variant}`}>Your name</label>
      <input id={`ms-${variant}`} type="text" aria-invalid={bad || undefined} />
      {variant !== 'line' && (
        <>
          {bad && <p className="field-err ms-err">Please enter your name.</p>}
          <button type="button" className="text-link ms-try" onClick={() => setBad((b) => !b)}>
            {bad ? 'Fix it' : 'Send it empty'}
          </button>
        </>
      )}
    </div>
  )
}

function Sent() {
  const [sent, setSent] = useState(false)
  return (
    <div className="ms-openclose">
      <button type="button" className="btn btn-primary" onClick={() => setSent((s) => !s)}>
        {sent ? 'Reset' : 'Send'}
      </button>
      {sent && (
        <p className="ms-sent">
          <span className="ms-tick" aria-hidden="true" /> Thank you, we will call you soon.
        </p>
      )}
    </div>
  )
}

function Veil({ kind }: { kind: 'today' | 'quick' | 'emblem' | 'none' }) {
  return (
    <div className={`ms-veilbox ms-veil--${kind}`}>
      <div className="ms-veilpage">
        <p className="h3">Every meal is a memory.</p>
      </div>
      {kind !== 'none' && (
        <div className="ms-veil">
          <span className="ms-veil-mark" />
        </div>
      )}
    </div>
  )
}

type Opening = {
  emblem: string | null
  photo: string | null
  headline: string
  intro: string
  green: boolean
}
type OpeningKind = 'today' | 'build' | 'split' | 'longer' | 'light'

/**
 * Q287: an opening candidate played full screen on the real emblem, hero photo and words, as a
 * visitor would see it. Replay restarts it; Close or Escape leaves.
 */
function FullOpening({
  n,
  name,
  note,
  kind,
  opening,
  today,
}: {
  n: number
  name: string
  note: string
  kind: OpeningKind
  opening: Opening
  today?: boolean
}) {
  const [run, setRun] = useState(0)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])
  return (
    <article className="ms-demo" id={`full${n}`}>
      <header className="ms-demo-head">
        <span className="ms-num">{n}</span>
        <div>
          <h3 className="ms-name">
            {name} {today && <span className="ms-today">on the site today</span>}
          </h3>
          <p className="ms-note">{note}</p>
        </div>
        <button
          type="button"
          className="btn btn-primary ms-replay"
          onClick={() => {
            setRun((r) => r + 1)
            setOpen(true)
          }}
        >
          Watch full screen
        </button>
      </header>
      {open && (
        <div className="ms-full" role="dialog" aria-label={`${n}: ${name}`}>
          <div className={`ms-open ms-open--${kind}`} key={run}>
            <div
              className={`ms-open-page${opening.photo ? '' : ' ms-open-page--plain'}${!opening.photo && opening.green ? ' ms-open-page--green' : ''}`}
            >
              {opening.photo && (
                <figure className="ms-open-photo">
                  <img src={opening.photo} alt="" />
                </figure>
              )}
              {kind === 'light' && <span className="ms-open-dim" />}
              <div className="ms-open-text">
                <p className="ms-open-title">{opening.headline}</p>
                <p className="ms-open-lead">{opening.intro}</p>
              </div>
            </div>
            <div className="ms-open-veil" aria-hidden="true">
              <span className="ms-open-half ms-open-half--top" />
              <span className="ms-open-half ms-open-half--bottom" />
              <div className="ms-open-mark">
                {opening.emblem ? (
                  <img className="ms-open-emblem" src={opening.emblem} alt="" />
                ) : (
                  <span className="ms-veil-mark ms-open-emblem" />
                )}
                <span className="ms-open-rule" />
              </div>
            </div>
          </div>
          <div className="ms-full-controls">
            <span className="ms-num">{n}</span>
            <button type="button" className="btn btn-outline" onClick={() => setRun((r) => r + 1)}>
              Replay
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </article>
  )
}

/** ADR-0063 step 4: every candidate, numbered. Hover and tap ones are tried by hand. */
export function Sampler({ photos, opening }: { photos: Photo[]; opening: Opening }) {
  const cards = (cls: string) => (
    <div className={`ms-cards ${cls}`}>
      {[0, 1, 2, 3].map((i) => (
        <Card key={i} photo={photos[i]} i={i} />
      ))}
    </div>
  )
  return (
    <main className="ms wrap">
      <header className="ms-intro">
        <p className="label">ADR-0063, step 4</p>
        <h1 className="h2">Motion sampler</h1>
        <p className="lead">
          Each option has a number. Press Replay to see it again; hover or tap the ones marked that
          way. Tell me the numbers you want, per group. Everything here follows the motion rules: it
          only moves, fades or changes colour, and it stops with reduce motion.
        </p>
      </header>

      <Group
        title="Entering"
        intro="How a section's heading, text and photos come in as you scroll to them."
      >
        <Demo
          n={1}
          name="Rise and fade"
          note="Each part rises 14 px as it fades in: today only the hero's text does this."
        >
          {() => (
            <div className="ms-enter-rise">
              <Heading />
            </div>
          )}
        </Demo>
        <Demo
          n={2}
          name="One after another"
          note="The cards come in a moment apart, left to right."
        >
          {() => cards('ms-enter-stagger')}
        </Demo>
        <Demo
          n={3}
          name="Photo settles"
          note="Each photo fades in while easing from slightly larger to its size, inside its frame."
        >
          {() => cards('ms-enter-settle')}
        </Demo>
        <Demo
          n={4}
          name="Line by line"
          note="Label, then heading, then intro, each rising in turn."
        >
          {() => (
            <div className="ms-enter-lines">
              <Heading />
            </div>
          )}
        </Demo>
        <Demo n={5} name="Fade only" note="Everything fades in where it is, with no movement.">
          {() => (
            <div className="ms-enter-fade">
              <Heading />
              {cards('')}
            </div>
          )}
        </Demo>
        <Demo
          n={6}
          name="Nothing"
          note="Sections are simply there, as now (only photos fade in as they load)."
          today
        >
          {() => (
            <div>
              <Heading />
              {cards('')}
            </div>
          )}
        </Demo>
      </Group>

      <Group title="Leaving" intro="How things close or go away.">
        <Demo n={7} name="Menu slides up and fades" note="The phone menu, closing." replay={false}>
          {() => <OpenClose kind="menu" />}
        </Demo>
        <Demo
          n={8}
          name="Pop-up drops and fades"
          note="The date picker and similar, closing: a 4 px drop."
          today
          replay={false}
        >
          {() => <OpenClose kind="popover-drop" />}
        </Demo>
        <Demo
          n={9}
          name="Pop-up shrinks and fades"
          note="The same, shrinking slightly toward its button."
          replay={false}
        >
          {() => <OpenClose kind="popover-scale" />}
        </Demo>
        <Demo
          n={10}
          name="Page change cross-fade"
          note="Between the home page and the privacy page: the old page fades into the new (the browser's own page transitions)."
          replay={false}
        >
          {() => <PageChange />}
        </Demo>
      </Group>

      <Group title="Hover (laptop)" intro="Move the pointer over each one.">
        <Demo n={11} name="Button lifts" note="Rises 2 px with a soft shadow." replay={false}>
          {() => <a className="btn btn-primary ms-h-lift">See the menu</a>}
        </Demo>
        <Demo
          n={12}
          name="Button fills"
          note="An outline button fills with colour from the left."
          replay={false}
        >
          {() => (
            <a className="btn btn-outline ms-h-fill">
              <span>Catering &amp; banquets</span>
            </a>
          )}
        </Demo>
        <Demo
          n={13}
          name="Colour change"
          note="The button's colour changes and it rises 1 px."
          today
          replay={false}
        >
          {() => <a className="btn btn-primary">See the menu</a>}
        </Demo>
        <Demo
          n={14}
          name="Underline draws in, arrow nudges"
          note="Text links."
          today
          replay={false}
        >
          {() => (
            <a className="text-link">
              Catering &amp; banquets <span aria-hidden="true">→</span>
            </a>
          )}
        </Demo>
        <Demo n={15} name="Photo zooms" note="The photo grows 4% inside its frame." replay={false}>
          {() => cards('ms-h-zoom')}
        </Demo>
        <Demo
          n={16}
          name="Card lifts"
          note="The whole card rises 4 px with a shadow."
          replay={false}
        >
          {() => cards('ms-h-cardlift')}
        </Demo>
      </Group>

      <Group title="Tap (phone)" intro="Press and hold each one.">
        <Demo
          n={17}
          name="Press nudges down"
          note="The button moves down 1 px and shrinks very slightly (98.5%) while pressed."
          today
          replay={false}
        >
          {() => <a className="btn btn-primary">See the menu</a>}
        </Demo>
        <Demo
          n={18}
          name="Press shrinks"
          note="The button shrinks to 97% while pressed."
          replay={false}
        >
          {() => <a className="btn btn-primary ms-t-shrink">See the menu</a>}
        </Demo>
        <Demo n={19} name="Press darkens" note="The button darkens while pressed." replay={false}>
          {() => <a className="btn btn-primary ms-t-dark">See the menu</a>}
        </Demo>
      </Group>

      <Group title="Forms" intro="The enquiry form's fields.">
        <Demo
          n={20}
          name="Focus line"
          note="A line grows across the field as you tap into it."
          replay={false}
        >
          {() => <Field variant="line" />}
        </Demo>
        <Demo
          n={21}
          name="Error slides in"
          note="The message slides down and fades in under the field."
          replay={false}
        >
          {() => <Field variant="error-slide" />}
        </Demo>
        <Demo
          n={22}
          name="Error shakes once"
          note="The field shakes gently, once (not with reduce motion)."
          replay={false}
        >
          {() => <Field variant="error-shake" />}
        </Demo>
        <Demo
          n={23}
          name="Sent: tick"
          note="A tick pops in beside the thank-you message."
          replay={false}
        >
          {() => <Sent />}
        </Demo>
      </Group>

      <Group title="Header" intro="Scroll inside each box.">
        <Demo
          n={24}
          name="Hides going down, back going up"
          note="More room to read; it returns as soon as you scroll up."
          replay={false}
        >
          {() => <HidingHeader />}
        </Demo>
        <Demo
          n={25}
          name="Stays, gains a shadow"
          note="It stays put and lifts off the page once you scroll."
          today
          replay={false}
        >
          {() => <ShadowHeader />}
        </Demo>
      </Group>

      <Group title="Carousel" intro="The dish carousel.">
        <Demo
          n={26}
          name="The card in front is larger"
          note="The others sit at 94% and grow as they reach the front."
          replay={false}
        >
          {() => cards('ms-c-focus')}
        </Demo>
      </Group>

      <Group title="Videos" intro="The kitchen video and the event videos.">
        <Demo
          n={27}
          name="Play button breathes"
          note="It grows and shrinks slowly until pressed."
          replay={false}
        >
          {() => (
            <div className="ms-video">
              <span className="evv-play ms-v-breathe" aria-hidden="true">
                <span className="evv-play-ico" />
              </span>
            </div>
          )}
        </Demo>
        <Demo
          n={28}
          name="Still fades into the video"
          note="When it starts, the still fades out over the moving picture."
        >
          {() => (
            <div className="ms-video ms-v-crossfade">
              <span className="ms-v-still" />
            </div>
          )}
        </Demo>
      </Group>

      <Group title="The opening veil" intro="What a visitor sees first. Replay to watch it again.">
        <Demo n={29} name="Today" note="Waits 0.6 s, then lifts in 0.6 s." today>
          {() => <Veil kind="today" />}
        </Demo>
        <Demo n={30} name="Quicker" note="Waits 0.3 s, then lifts in 0.5 s.">
          {() => <Veil kind="quick" />}
        </Demo>
        <Demo
          n={31}
          name="Emblem only"
          note="The emblem fades in and out over the page, no curtain (0.9 s)."
        >
          {() => <Veil kind="emblem" />}
        </Demo>
        <Demo n={32} name="No veil" note="The page is simply there.">
          {() => <Veil kind="none" />}
        </Demo>
      </Group>
      <Group
        title="A more dramatic opening (Q287)"
        intro="Full screen, on the real emblem, hero photo and words. Each one stays within the 3 s first-screen limit on a phone; tapping or scrolling would still skip it on the site."
      >
        <FullOpening
          n={30}
          name="Quicker"
          note="Waits 0.3 s, then lifts in 0.5 s (0.8 s). For comparison."
          kind="today"
          opening={opening}
          today
        />
        <FullOpening
          n={33}
          name="Build and hold"
          note="The emblem rises and the line draws, a beat of stillness, then the veil lifts slowly as the photo eases back and the words follow (1.7 s)."
          kind="build"
          opening={opening}
        />
        <FullOpening
          n={34}
          name="Curtain split"
          note="The same build, then the line becomes a seam: the top half rises, the bottom half falls, onto the hero (1.7 s)."
          kind="split"
          opening={opening}
        />
        <FullOpening
          n={35}
          name="Just longer"
          note="Today's animation, slower: waits 0.6 s, then lifts in 1 s (1.6 s)."
          kind="longer"
          opening={opening}
        />
        <FullOpening
          n={36}
          name="Build and hold, lights up"
          note="Like 33, and the photo starts dim and brightens as it settles, like lights coming up (1.7 s)."
          kind="light"
          opening={opening}
        />
      </Group>
    </main>
  )
}
