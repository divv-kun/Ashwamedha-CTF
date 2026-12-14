/**
 * COMPETITION FORMAT · THE FIVE SACRED DIYAS
 *
 * A palace corridor at dusk with five brass lamps along a sandstone path,
 * one for each stage of the competition. The section pins while the
 * visitor scrolls through it (ordinary page scroll, never hijacked): the
 * camera walks the path, each lamp catches flame as its stage is reached
 * and stays burning, and the stage's details are read beside it. At the
 * end all five burn together.
 *
 * Reduced motion: no pinning; one still view of the five lit lamps and
 * every stage laid out below. No WebGL (or a 'lite' device): the same
 * layout with drawn lamps.
 */
import { lazy, Suspense, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import ErrorBoundary from '../shared/ErrorBoundary'
import SectionHeading from '../shared/SectionHeading'
import Pending from '../shared/Pending'
import { competitionConfig } from '../../config/competitionConfig'
import { eventConfig } from '../../config/eventConfig'
import { useNextMilestone } from '../../hooks/useCountdown'
import { getDeviceProfile } from '../../hooks/useDeviceTier'
import { formatEventDate } from '../../utils/links'
import { FINALE, IGNITE_LEAD, progressAt, stageAt } from '../../three/scenes/diyaTimeline'

const DiyaPathway = lazy(() => import('../../three/scenes/DiyaPathway'))

const ROMAN = ['I', 'II', 'III', 'IV', 'V']
const dateOf = (key) => formatEventDate(eventConfig.dates[key])

/** The five stages: each milestone, with its round's full details where it has one. */
const STAGES = competitionConfig.milestones.map((m) => ({
  ...m,
  iso: eventConfig.dates[m.key],
  round: competitionConfig.rounds.find((r) => r.dateKey === m.key) ?? null,
}))
const N = STAGES.length

/* ───────────── what is read beside each lamp ───────────── */

function StageText({ s, i, next, compact = false }) {
  const r = s.round
  return (
    <div>
      <p className="type-label tracking-[0.3em] text-gold/80">
        Stage {ROMAN[i]} <span className="text-gold/40">of {ROMAN[N - 1]}</span>
      </p>
      <h3 className={`mt-2 font-display tracking-[0.08em] text-ivory uppercase ${compact ? 'text-xl' : 'text-[clamp(1.4rem,1.1rem+1vw,2.1rem)]'}`}>
        {s.label}
      </h3>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className={`font-serif text-gold-warm ${compact ? 'text-lg' : 'text-xl'}`}>
          <Pending value={s.iso ? formatEventDate(s.iso) : null} />
        </span>
        {next?.key === s.key && (
          <span className="type-label inline-flex items-center gap-2 tracking-[0.3em] text-brass-light">
            <span className="h-1.5 w-1.5 rotate-45 bg-brass-light" aria-hidden /> Next on the path
          </span>
        )}
      </p>
      {s.place && <p className="type-note mt-0.5 text-sand/85">{s.place}</p>}

      {r && (
        <div className={`border-t border-brass/30 ${compact ? 'mt-3 pt-3 md:mt-4 md:pt-4' : 'mt-4 pt-4'}`}>
          <p className="font-serif text-xl text-gold-warm italic">{r.title}</p>
          <p className="type-note mt-1 text-sand/90">{r.summary}</p>
          <dl className={`grid grid-cols-2 gap-x-6 ${compact ? 'mt-2 gap-y-1 md:mt-3 md:gap-y-2' : 'mt-3 gap-y-2'}`}>
            {r.details.map((d) => (
              <div key={d.label} className="border-b border-brass/15 pb-1">
                <dt className="type-label text-sand/80">{d.label}</dt>
                <dd className="font-serif text-[1.02rem] leading-snug text-ivory">
                  <Pending value={d.dateKey ? dateOf(d.dateKey) : d.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  )
}

/** The five numerals, warmed as their lamps are lit; each one walks the visitor to its lamp. */
function LampIndex({ lit, active, onGo }) {
  return (
    <div className="flex items-center gap-1.5" role="group" aria-label="Go to stage">
      {STAGES.map((s, i) => (
        <button
          key={s.key}
          type="button"
          onClick={() => onGo(i)}
          aria-label={`Stage ${i + 1}: ${s.label}`}
          aria-current={i === active ? 'step' : undefined}
          className={`relative grid h-8 min-w-8 place-items-center px-1 font-display text-sm transition-colors duration-700 ${
            i <= lit ? 'text-gold-warm' : 'text-sand/40 hover:text-sand/70'
          }`}
        >
          {ROMAN[i]}
          <span
            className={`absolute -bottom-0.5 left-1/2 h-px -translate-x-1/2 bg-brass-light transition-all duration-500 ${
              i === active ? 'w-5 opacity-100' : 'w-0 opacity-0'
            }`}
            aria-hidden
          />
        </button>
      ))}
    </div>
  )
}

/* ───────────── the walk ───────────── */

function PinnedCorridor({ next, quality }) {
  const track = useRef(null)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const [state, setState] = useState({ active: 0, lit: -1, finale: false, hint: true })

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const f = stageAt(p)
    const nextState = {
      active: Math.min(N - 1, Math.max(0, Math.round(f))),
      lit: Math.min(N - 1, Math.floor(f + IGNITE_LEAD)),
      finale: f > FINALE + 0.15,
      hint: f < -0.2,
    }
    setState((s) =>
      s.active === nextState.active && s.lit === nextState.lit && s.finale === nextState.finale && s.hint === nextState.hint ? s : nextState,
    )
  })

  const go = (i) => {
    const el = track.current
    const top = el.getBoundingClientRect().top + window.scrollY
    const run = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + progressAt(i) * run, behavior: 'smooth' })
  }

  const s = STAGES[state.active]

  return (
    <div ref={track} className="relative h-[560svh] md:h-[500svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* the corridor: full bleed on desktop, the upper part of the screen on phones */}
        <div className="absolute inset-x-0 top-0 h-[50%] md:h-full">
          <ErrorBoundary name="DiyaPathway" fallback={<div className="h-full w-full bg-[#140d0b]" />}>
            <Suspense fallback={<div className="h-full w-full bg-[#140d0b]" />}>
              <DiyaPathway progress={scrollYProgress} quality={quality} className="h-full w-full" />
            </Suspense>
          </ErrorBoundary>
          {/* soften the edges into the page */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-charcoal to-transparent" aria-hidden />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-charcoal to-transparent md:h-32" aria-hidden />
          <motion.div
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-[52%] bg-linear-to-r from-charcoal/95 via-charcoal/70 to-transparent md:block"
            animate={{ opacity: state.finale ? 0 : 1 }}
            transition={{ duration: 1.2 }}
            aria-hidden
          />
        </div>

        {/* Chandransh : Chhote phones par StageText clip na ho isliye mobile par overflow-y-auto diya hai. */}
        <motion.div
          className="absolute inset-x-0 bottom-0 top-[46%] overflow-y-auto px-5 pb-24 sm:px-8 md:inset-y-0 md:top-0 md:right-auto md:flex md:w-[min(46%,560px)] md:items-center md:overflow-visible md:pb-0 md:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]"
          animate={{ opacity: state.finale ? 0 : 1, x: state.finale ? -24 : 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{ pointerEvents: state.finale ? 'none' : undefined }}
        >
          <div className="w-full max-w-md" aria-hidden>
            <div className="grid">
              <AnimatePresence initial={false}>
                <motion.div
                  key={s.key}
                  className="col-start-1 row-start-1"
                  initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                >
                  <StageText s={s} i={state.active} next={next} compact />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* stage index, bottom right on desktop; hidden on phones where space is for the text */}
        <div className="absolute right-[max(2rem,calc((100vw-80rem)/2+2rem))] bottom-8 hidden md:block">
          <LampIndex lit={state.lit} active={state.active} onGo={go} />
        </div>

        {/* first-visit cue */}
        <motion.p
          className="type-label pointer-events-none absolute top-[40%] left-1/2 -translate-x-1/2 tracking-[0.25em] whitespace-nowrap text-gold-warm/80 md:top-auto md:bottom-10 md:tracking-[0.35em]"
          animate={{ opacity: state.hint ? 1 : 0 }}
          transition={{ duration: 0.6 }}
          aria-hidden
        >
          Scroll to light the lamps
        </motion.p>

        {/* closing line once all five burn */}
        <motion.p
          className="pointer-events-none absolute inset-x-0 bottom-[12%] text-center font-serif text-[clamp(1.3rem,1rem+1vw,2rem)] text-gold-warm italic md:bottom-16"
          animate={{ opacity: state.finale ? 1 : 0, y: state.finale ? 0 : 10 }}
          transition={{ duration: 1.1, delay: state.finale ? 0.4 : 0 }}
          aria-hidden
        >
          Five lamps lit. The path to the crown is open.
        </motion.p>
      </div>
    </div>
  )
}

/* ───────────── still and drawn versions ───────────── */

/** A drawn brass diya for devices without WebGL. */
function DiyaGlyph({ lit = true, still }) {
  return (
    <svg viewBox="0 0 80 80" className="h-16 w-16 overflow-visible" aria-hidden>
      <defs>
        <linearGradient id="glyph-brass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6c483" />
          <stop offset="0.45" stopColor="#b48541" />
          <stop offset="1" stopColor="#5e421f" />
        </linearGradient>
        <radialGradient id="glyph-flame" cx="50%" cy="75%" r="70%">
          <stop offset="0" stopColor="#fff6d8" />
          <stop offset="0.45" stopColor="#ffc15a" />
          <stop offset="1" stopColor="#e2561a" />
        </radialGradient>
        <radialGradient id="glyph-glow">
          <stop offset="0" stopColor="#ffb662" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffb662" stopOpacity="0" />
        </radialGradient>
      </defs>
      {lit && <circle cx="58" cy="34" r="26" fill="url(#glyph-glow)" />}
      <path d="M26 78 h28 l-4 -6 h-20 z M36 72 v-10 h8 v10 z" fill="url(#glyph-brass)" />
      <path d="M12 52 Q14 64 40 64 Q60 64 66 50 L74 44 Q62 46 58 48 Q40 46 12 52 Z" fill="url(#glyph-brass)" />
      <path d="M64 46 L70 38" stroke="#2a1c12" strokeWidth="2.4" strokeLinecap="round" />
      {lit && (
        <path
          d="M70 38 C 64 32 66 24 70 12 C 74 24 76 32 70 38 Z"
          fill="url(#glyph-flame)"
          style={still ? undefined : { transformOrigin: '70px 38px', animation: 'flicker 2.2s ease-in-out infinite' }}
        />
      )}
    </svg>
  )
}

function StillCorridor({ next, webgl, reduce }) {
  return (
    <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
      {webgl && (
        <div className="relative mb-12 h-[clamp(280px,52svh,560px)] overflow-hidden">
          <ErrorBoundary name="DiyaPathwayStill" fallback={<div className="h-full w-full bg-[#140d0b]" />}>
            <Suspense fallback={<div className="h-full w-full bg-[#140d0b]" />}>
              <DiyaPathway still quality="low" className="h-full w-full" />
            </Suspense>
          </ErrorBoundary>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-linear-to-b from-charcoal to-transparent" aria-hidden />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-charcoal to-transparent" aria-hidden />
        </div>
      )}
      <ol className="grid gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
        {STAGES.map((s, i) => (
          <li key={s.key} className="flex gap-5" aria-current={next?.key === s.key ? 'step' : undefined}>
            {!webgl && <DiyaGlyph still={reduce} />}
            <StageText s={s} i={i} next={next} />
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ───────────── the section ───────────── */

export default function Trials() {
  const reduceFm = useReducedMotion()
  const profile = useMemo(getDeviceProfile, [])
  const reduce = reduceFm || profile.reducedMotion
  const webgl = profile.webgl !== false && profile.tier !== 'lite'
  const pinned = webgl && !reduce
  const next = useNextMilestone(STAGES)?.milestone

  return (
    <section id="trials" aria-labelledby="trials-title" className="relative pt-24 pb-16 sm:pt-32 sm:pb-24">
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="trials-title"
          compact
          kicker="Competition format"
          title="The Five Sacred Diyas"
          intro={`Two trials stand between you and the crown. Only the top ${eventConfig.finalists} teams pass from the first to the second.`}
        />
      </div>

      {pinned ? (
        <>
          <PinnedCorridor next={next} quality={profile.tier === 'high' ? 'high' : 'low'} />
          {/* the walk shows one stage at a time; assistive tech gets all five at once */}
          <ol className="sr-only">
            {STAGES.map((s, i) => (
              <li key={s.key} aria-current={next?.key === s.key ? 'step' : undefined}>
                <StageText s={s} i={i} next={next} />
              </li>
            ))}
          </ol>
        </>
      ) : (
        /* Chandransh : Reduced motion par Three.js download aur mount avoid karte hain. */
        <StillCorridor next={next} webgl={webgl && !reduce} reduce={reduce} />
      )}
    </section>
  )
}
