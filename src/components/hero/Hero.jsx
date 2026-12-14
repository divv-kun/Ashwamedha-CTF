/**
 * The palace courtyard: the first view after the gates open.
 *
 * The scene is real 3D (three.js, see PalaceCourtyard): a Rajput palace at
 * golden hour seen from beneath its entrance arch, with the Royal Seal set
 * into the facade behind the title. The page's words sit over it.
 *
 * Entrance (one anime.js timeline): the architecture emerges from shade as
 * the camera settles, the seal catches the light, the name is inscribed
 * letter by letter, then the subtitle, the calls to action and the plaque.
 *
 * Devices without WebGL (or 'lite' ones) get a still photograph of the
 * same scene. Reduced motion: the settled view, no entrance, no parallax.
 */
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { createTimeline, stagger } from 'animejs'
import { CalendarDays, Coins, MapPin, Radio } from '../shared/CraftIcons'
import { eventConfig, hostLine } from '../../config/eventConfig'
import { formatShortDate, registrationState, scrollToSection } from '../../utils/links'
import { useRegister } from '../register/RegisterContext'
import RoyalButton from '../shared/RoyalButton'
import Pending from '../shared/Pending'
import { BrassCorner } from '../shared/Ornament'
import ErrorBoundary from '../shared/ErrorBoundary'
import { getDeviceProfile } from '../../hooks/useDeviceTier'

const PalaceCourtyard = lazy(() => import('../../three/scenes/PalaceCourtyard'))

// Chandransh : Missing /hero-poster.jpg 404 hatane ke liye pure CSS royal backdrop fallback banaya hai.
function HeroFallbackBackdrop() {
  return (
    <div
      aria-hidden
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(65% 45% at 50% 34%, rgba(205,150,72,0.22), rgba(74,16,27,0.28) 45%, #120b08 85%)',
      }}
    />
  )
}

/* ───────────── framed pieces ───────────── */

/** A call to action set in an engraved brass frame, with diamond finials at either end. */
function FramedAction({ children, primary = false, ...props }) {
  return (
    <span className="group/frame relative inline-flex">
      <span
        className={`relative inline-flex p-[3px] transition-[filter,box-shadow] duration-500 group-hover/frame:brightness-125 ${
          primary
            ? 'shadow-[0_14px_34px_-16px_rgba(0,0,0,.95),0_0_0_1px_rgba(0,0,0,.55)] group-hover/frame:shadow-[0_14px_40px_-12px_rgba(120,30,40,.9),0_0_0_1px_rgba(0,0,0,.55),0_0_28px_-6px_rgba(226,190,120,.45)]'
            : 'shadow-[0_14px_34px_-16px_rgba(0,0,0,.95),0_0_0_1px_rgba(0,0,0,.55)]'
        }`}
        style={{
          background:
            'linear-gradient(180deg,#f0dcae 0%,#c59a52 22%,#7d5726 50%,#b48a48 74%,#e9cf98 100%)',
        }}
      >
        <RoyalButton
          {...props}
          className={`border-0! ${primary ? '' : 'bg-[linear-gradient(180deg,rgba(30,18,12,.88),rgba(14,9,6,.92))]! text-gold-warm! backdrop-blur-sm'}`}
        >
          {children}
        </RoyalButton>
      </span>
      {[-1, 1].map((s) => (
        <span
          key={s}
          aria-hidden
          className="pointer-events-none absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border border-[#6d4c22] bg-linear-to-br from-[#f0dcae] to-[#9a7034] transition-transform duration-500 group-hover/frame:scale-125"
          style={{ [s < 0 ? 'left' : 'right']: '-5px' }}
        />
      ))}
    </span>
  )
}

/** A brass rivet head. */
const Rivet = ({ className }) => (
  <span
    aria-hidden
    className={`absolute h-[7px] w-[7px] rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff1c9,#c79a4f_45%,#5d4019)] shadow-[0_1px_1px_rgba(0,0,0,.7)] ${className}`}
  />
)

/**
 * The event facts on a mounted plaque: a burgundy lacquered panel in a
 * cast-brass frame, with engraved corners, rivets and brass dividers.
 */
function Plaque({ facts }) {
  return (
    <div
      className="relative mx-auto max-w-4xl p-[4px] shadow-[0_30px_60px_-30px_rgba(0,0,0,.95),0_0_0_1px_rgba(0,0,0,.6)]"
      style={{ background: 'linear-gradient(180deg,#ead3a0 0%,#b88d4a 18%,#6e4b20 50%,#a67d3e 80%,#dfc48c 100%)' }}
    >
      <div
        className="relative px-2 py-2 sm:px-3"
        style={{
          background:
            'radial-gradient(120% 140% at 50% 0%, rgba(255,214,150,.10), transparent 55%), linear-gradient(180deg,#53131f 0%,#3d0d17 55%,#2c0a11 100%)',
          boxShadow: 'inset 0 1px 0 rgba(255,228,186,.18), inset 0 -10px 24px rgba(0,0,0,.45)',
        }}
      >
        {/* engraved inner border */}
        <span className="pointer-events-none absolute inset-[7px] border border-[#c9a45c]/35" aria-hidden />
        <span className="pointer-events-none absolute inset-[10px] border border-black/40" aria-hidden />
        <BrassCorner className="pointer-events-none absolute top-1.5 left-1.5 h-7 w-7" />
        <BrassCorner className="pointer-events-none absolute top-1.5 right-1.5 h-7 w-7 rotate-90" />
        <BrassCorner className="pointer-events-none absolute bottom-1.5 left-1.5 h-7 w-7 -rotate-90" />
        <BrassCorner className="pointer-events-none absolute right-1.5 bottom-1.5 h-7 w-7 rotate-180" />
        <Rivet className="top-[3px] left-1/2 -translate-x-1/2" />
        <Rivet className="bottom-[3px] left-1/2 -translate-x-1/2" />
        <Rivet className="top-1/2 left-[3px] -translate-y-1/2" />
        <Rivet className="top-1/2 right-[3px] -translate-y-1/2" />

        <dl className="relative grid grid-cols-2 md:grid-cols-4">
          {facts.map(({ icon: Icon, label, value, note, accent }, i) => (
            <div
              key={label}
              className={`relative px-4 py-4 text-left sm:px-6 sm:py-5 ${i % 2 ? 'border-l border-[#c9a45c]/25' : ''} ${
                i > 1 ? 'border-t border-[#c9a45c]/25 md:border-t-0' : ''
              } ${i === 2 ? 'md:border-l' : ''}`}
            >
              {i > 0 && (
                <span
                  aria-hidden
                  className={`absolute top-1/2 -left-[3.5px] hidden h-1.5 w-1.5 -translate-y-1/2 rotate-45 bg-[#d9b874] md:block`}
                />
              )}
              <dt className="flex items-center gap-2 font-sans text-[10px] tracking-[0.25em] text-[#d9b874] uppercase">
                <Icon size={13} aria-hidden /> {label}
              </dt>
              <dd className={`mt-1.5 font-serif text-lg ${accent ? 'text-gold-warm' : 'text-ivory'}`}>
                <Pending value={value} />
                {note && <span className="block font-sans text-[11px] tracking-wider text-sand/85">{note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}

/* ───────────── the section ───────────── */

function useSceneMode() {
  return useMemo(() => {
    const p = getDeviceProfile()
    const webgl = p.webgl !== false && p.tier !== 'lite'
    return { webgl, still: p.reducedMotion, quality: p.tier === 'high' ? 'high' : 'low' }
  }, [])
}

export default function Hero({ ready }) {
  const ref = useRef(null)
  const content = useRef(null)
  const { openRegister } = useRegister()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const lift = useTransform(scrollYProgress, [0, 1], ['0%', '-12%'])

  const mode = useSceneMode()
  // The scene reads this every frame; the entrance timeline animates it.
  const reveal = useRef({ arch: mode.still ? 1 : 0, seal: mode.still ? 1 : 0, still: mode.still }).current
  const [sceneReady, setSceneReady] = useState(!mode.webgl)
  const onSceneReady = useCallback(() => setSceneReady(true), [])
  // Mount the 3D scene once the intro has handed over (it has its own WebGL scene).
  const mountScene = mode.webgl && ready

  // If the scene is slow to arrive, do not hold the words back for it.
  const [timedOut, setTimedOut] = useState(false)
  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => setTimedOut(true), 2200)
    return () => clearTimeout(t)
  }, [ready])
  const go = ready && (sceneReady || timedOut)

  // The entrance: architecture, seal, name, words, actions, plaque.
  useEffect(() => {
    const root = content.current
    if (!go || !root) return
    const q = (s) => root.querySelectorAll(s)
    if (mode.still) {
      q('[data-enter],[data-l]').forEach((el) => (el.style.opacity = '1'))
      reveal.arch = 1
      reveal.seal = 1
      return
    }
    let tl
    let cancelled = false
    // Inscribe the name once its face has loaded, never mid-swap.
    const fontReady = document.fonts?.load?.('600 1em "Cormorant Garamond"') ?? Promise.resolve()
    Promise.race([fontReady, new Promise((r) => setTimeout(r, 900))])
      .catch(() => {})
      .then(() => {
        if (cancelled) return
        tl = createTimeline({ defaults: { ease: 'outExpo' } })
          .add(reveal, { arch: [reveal.arch, 1], duration: 3000, ease: 'inOutSine' }, 0)
          .add(reveal, { seal: [0, 1], duration: 1800, ease: 'outCubic' }, 1100)
          .add(q('[data-enter="kicker"]'), { opacity: [0, 1], translateY: [10, 0], duration: 1100 }, 1300)
          .add(
            q('[data-l]'),
            {
              opacity: [0, 1],
              translateY: ['0.28em', '0em'],
              filter: ['blur(10px)', 'blur(0px)'],
              duration: 1500,
              delay: stagger(65, { from: 'center' }),
            },
            1450,
          )
          .add(q('[data-enter="rule"]'), { opacity: [0, 1], scaleX: [0, 1], duration: 1400 }, 2100)
          .add(q('[data-enter="words"]'), { opacity: [0, 1], translateY: [14, 0], duration: 1200, delay: stagger(140) }, 2250)
          .add(q('[data-enter="actions"]'), { opacity: [0, 1], translateY: [16, 0], duration: 1100 }, 2700)
          .add(q('[data-enter="plaque"]'), { opacity: [0, 1], translateY: [22, 0], duration: 1300 }, 2950)
          .add(q('[data-enter="cue"]'), { opacity: [0, 1], duration: 900 }, 3500)
      })
    return () => {
      cancelled = true
      tl?.revert()
    }
  }, [go, mode.still, reveal])

  const d = eventConfig.dates
  const reg = registrationState()
  const facts = [
    { icon: CalendarDays, label: 'Online Qualifier', value: formatShortDate(d.qualifierRound) },
    { icon: MapPin, label: 'Grand Finals', value: formatShortDate(d.finalRound), note: eventConfig.venue },
    { icon: Coins, label: 'Prize pool', value: eventConfig.prizePool, accent: true },
    { icon: Radio, label: 'Registration', value: reg.canRegister ? 'Open now' : reg.status === 'closed' ? 'Closed' : 'Opening soon' },
  ]
  const hidden = { opacity: 0 }

  return (
    <section
      id="home"
      ref={ref}
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#120b08] pt-28 pb-24 sm:pb-20"
    >
      {/* the palace */}
      <div className="absolute inset-0" aria-hidden>
        {!mode.webgl && <HeroFallbackBackdrop />}
        {mountScene && (
          <ErrorBoundary name="PalaceCourtyard" fallback={<HeroFallbackBackdrop />}>
            <Suspense fallback={<HeroFallbackBackdrop />}>
              <PalaceCourtyard
                reveal={reveal}
                scroll={scrollYProgress}
                quality={mode.quality}
                still={mode.still}
                onReady={onSceneReady}
                className="absolute inset-0"
              />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>

      {/* light for the words: the nav's ground at the top, a soft shade behind the inscription, the page below */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-linear-to-b from-[#0e0907]/85 to-transparent" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(56% 30% at 50% 33%, rgba(16,7,5,.72), rgba(16,7,5,.32) 55%, transparent 82%)' }}
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-linear-to-t from-charcoal via-charcoal/60 to-transparent" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(130% 90% at 50% 40%, transparent 55%, rgba(10,6,4,.7))' }}
        aria-hidden
      />

      {/* the words */}
      {/* Chandransh : Reduced motion par scroll parallax disable rakhte hain. */}
      <motion.div
        ref={content}
        style={mode.still ? undefined : { opacity: fade, y: lift }}
        className="relative z-10 mx-auto w-full max-w-6xl px-5 text-center"
      >
        <p
          data-enter="kicker"
          style={hidden}
          className="flex items-center justify-center gap-4 font-sans text-[11px] font-semibold tracking-[0.5em] text-ivory/90 uppercase [text-shadow:0_1px_2px_rgba(0,0,0,.9),0_0_14px_rgba(0,0,0,.8)] sm:text-xs"
        >
          <span className="h-px w-8 bg-linear-to-r from-transparent to-gold-warm/70 sm:w-14" aria-hidden />
          {eventConfig.organiser} presents
          <span className="h-px w-8 bg-linear-to-l from-transparent to-gold-warm/70 sm:w-14" aria-hidden />
        </p>

        <h1
          id="hero-title"
          aria-label={eventConfig.eventName}
          className="hero-title mt-5 font-serif text-[clamp(2rem,8.8vw,8.4rem)] leading-[0.92] font-semibold tracking-[0.12em] sm:mt-6 sm:whitespace-nowrap"
        >
          {[...eventConfig.eventName].map((ch, i) => (
            <span key={i} data-l aria-hidden className="text-engraved inline-block" style={hidden}>
              {ch}
            </span>
          ))}
        </h1>

        <div data-enter="rule" style={hidden} className="mx-auto mt-4 flex max-w-md items-center justify-center gap-3" aria-hidden>
          <span className="h-px flex-1 bg-linear-to-r from-transparent via-[#d9b874]/70 to-[#d9b874]" />
          <span className="h-2 w-2 rotate-45 border border-[#d9b874] bg-[#5a1822]" />
          <span className="h-px flex-1 bg-linear-to-l from-transparent via-[#d9b874]/70 to-[#d9b874]" />
        </div>

        <p
          lang="sa"
          data-enter="words"
          style={hidden}
          className="mt-3 font-deva text-[clamp(1.15rem,0.9rem+1.1vw,1.7rem)] text-[#e2c88e] [text-shadow:0_2px_10px_rgba(0,0,0,.8)]"
        >
          {eventConfig.eventNameDevanagari}
        </p>

        <div data-enter="words" style={hidden}>
          <p className="mt-4 font-serif text-[clamp(1rem,0.8rem+0.9vw,1.4rem)] font-medium tracking-[0.32em] text-ivory uppercase [text-shadow:0_2px_12px_rgba(0,0,0,.85)]">
            {eventConfig.eventSubtitle}
          </p>
          <p className="mt-2 font-serif text-[clamp(1.05rem,1rem+0.35vw,1.25rem)] text-ivory/85 italic [text-shadow:0_2px_10px_rgba(0,0,0,.9)]">
            A national-level Capture The Flag, organised by {hostLine()}
          </p>
        </div>

        <div data-enter="actions" style={hidden} className="mt-9 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-7">
          <FramedAction primary size="lg" magnetic onClick={() => openRegister()}>
            Register for the quest
          </FramedAction>
          <FramedAction variant="ghost" size="lg" onClick={() => scrollToSection('about')}>
            Explore the kingdom
          </FramedAction>
        </div>

        <div data-enter="plaque" style={hidden} className="mt-11">
          <Plaque facts={facts} />
        </div>
      </motion.div>

      {/* ornamental scroll indicator */}
      <button
        data-enter="cue"
        style={{ ...hidden, animation: 'bob 3.6s ease-in-out infinite' }}
        onClick={() => scrollToSection('about')}
        aria-label="Scroll to About"
        className="absolute bottom-24 left-1/2 z-10 -translate-x-1/2 text-gold-warm sm:bottom-5"
      >
        <svg width="28" height="54" viewBox="0 0 28 54" fill="none" stroke="currentColor" aria-hidden>
          <path d="M14 2 V40" strokeWidth="1" />
          <path d="M14 8 L18 14 L14 20 L10 14 Z" strokeWidth="1" />
          <path d="M4 34 L14 50 L24 34" strokeWidth="1.4" />
          <path d="M8 32 L14 42 L20 32" strokeWidth="0.8" opacity="0.6" />
        </svg>
      </button>
    </section>
  )
}
