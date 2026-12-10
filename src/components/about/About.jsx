/**
 * The royal audience chamber. A manuscript is mounted at the centre in a
 * carved architectural frame (arched crest with an engraved inscription,
 * pilasters, a plinth bearing the counts); the competition facts sit in
 * recessed alcoves on either side. The passage is written onto the vellum
 * in ink as the visitor scrolls.
 */
import { useEffect, useRef } from 'react'
import { animate } from 'animejs'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import SectionHeading from '../shared/SectionHeading'
import Reveal from '../shared/Reveal'
import Pending from '../shared/Pending'
import RoyalButton from '../shared/RoyalButton'
import { ArchFrame, cuspedArchPath } from '../shared/Architecture'
import { useRegister } from '../register/RegisterContext'
import { eventConfig, hostLine } from '../../config/eventConfig'
import { competitionConfig } from '../../config/competitionConfig'
import { challengeConfig } from '../../config/challengeConfig'
import { formatShortDate } from '../../utils/links'

/* ───────────── Counts on the plinth ───────────── */

/** Counter that rolls up when scrolled into view (anime.js). */
function Stat({ value, label }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.textContent = '00'
    const obj = { n: 0 }
    let a
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      a = animate(obj, {
        n: value,
        duration: 1600,
        ease: 'outExpo',
        onUpdate: () => (el.textContent = String(Math.round(obj.n)).padStart(2, '0')),
      })
      obs.disconnect()
    })
    obs.observe(el)
    return () => {
      obs.disconnect()
      a?.pause()
    }
  }, [value])
  return (
    <div className="recess px-2 py-4 text-center">
      <p ref={ref} className="font-display text-[clamp(2.3rem,1.8rem+2vw,3rem)] leading-none text-metal">
        {String(value).padStart(2, '0')}
      </p>
      <p className="type-label mt-2 text-sand">{label}</p>
    </div>
  )
}

/* ───────────── Ink on vellum ───────────── */

// Ink lands thin and warm, then darkens as it dries. No light, no glow.
const WET = 'rgba(122, 84, 50, 0.55)'

/**
 * One word written in ink as scroll passes through [from, to]: it soaks in
 * (opacity), bleeds a little at the edges, then dries to its full colour.
 */
function InkWord({ progress, from, to, dry, children }) {
  const span = to - from
  const opacity = useTransform(progress, [from, from + span * 0.45], [0, 1])
  const color = useTransform(progress, [from + span * 0.2, to + span * 0.6], [WET, dry])
  const bleed = useTransform(progress, [from, to + span * 0.4], [1.6, 0])
  const textShadow = useTransform(bleed, (b) => (b < 0.05 ? 'none' : `0 0 ${b.toFixed(2)}px rgba(70, 42, 20, ${(b / 3).toFixed(2)})`))
  return <motion.span style={{ opacity, color, textShadow }}>{children}</motion.span>
}

/** Splits text into words and spreads their writing across [start, end] of the scroll progress. */
function InkWords({ text, progress, start, end, dry, reduce }) {
  if (reduce) return <span style={{ color: dry }}>{text}</span>
  const words = text.split(' ')
  const step = (end - start) / words.length
  return words.map((w, i) => (
    <span key={i}>
      <InkWord progress={progress} from={start + i * step} to={start + (i + 1.8) * step} dry={dry}>
        {w}
      </InkWord>
      {i < words.length - 1 ? ' ' : ''}
    </span>
  ))
}

/** Illuminated initial: a maroon ground in a gilt border with a climbing vine. */
function Initial({ letter, style }) {
  return (
    <motion.span
      style={style}
      className="relative float-left mt-1.5 mr-4 mb-1 block h-[5.4rem] w-[5.4rem] sm:h-[6.6rem] sm:w-[6.6rem]"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
        <rect x="2" y="2" width="96" height="96" fill="#6a1a24" />
        <rect x="2" y="2" width="96" height="96" fill="none" stroke="#8f6f3a" strokeWidth="2.4" />
        <rect x="7" y="7" width="86" height="86" fill="none" stroke="#b9975a" strokeWidth="0.8" />
        <g fill="none" stroke="#c7a76a" strokeWidth="1" opacity="0.75">
          <path d="M12 88 C24 74 16 60 28 52 C38 46 34 34 44 26 C52 20 56 22 60 14" />
          <path d="M88 12 C78 24 84 38 74 46 C66 52 70 64 60 72 C52 78 48 76 42 86" />
        </g>
        <g fill="#c7a76a" opacity="0.8">
          {[
            [24, 62, -30],
            [38, 38, 20],
            [76, 38, 160],
            [64, 62, 200],
          ].map(([x, y, r]) => (
            <path key={`${x}${y}`} d="M0 0 Q5 -6 10 0 Q5 4 0 0Z" transform={`translate(${x} ${y}) rotate(${r})`} />
          ))}
          <circle cx="7" cy="7" r="2.2" />
          <circle cx="93" cy="7" r="2.2" />
          <circle cx="7" cy="93" r="2.2" />
          <circle cx="93" cy="93" r="2.2" />
        </g>
      </svg>
      <span className="absolute inset-0 grid place-items-center pt-1 font-display text-[3.6rem] leading-none text-[#e2cc98] sm:text-[4.4rem]">
        {letter}
      </span>
    </motion.span>
  )
}

const PASSAGE = [
  'n a realm where knowledge is power and intelligence determines victory, a new quest begins.',
  `Organised by ${eventConfig.organiser}, Ashwamedha is a national-level Capture The Flag that opens the palace gates to every seeker of cybersecurity skill. Teams win national visibility, hands-on experience against real-world problems, and a path to placement opportunities, with a ${eventConfig.prizePoolShort} treasury for the victors.`,
  'Enter the arena. Decode the mysteries. Prove your mastery.',
]

// Ink colours: iron-gall black for the text, faded rubric red for the closing line.
const INK = { body: '#24150c', second: '#3a2616', rubric: '#7a2620' }

function Manuscript() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.55'] })
  const capOpacity = useTransform(scrollYProgress, [0, 0.07], [0, 1])
  const w = (i, a, b, dry) => (
    <InkWords text={PASSAGE[i]} progress={scrollYProgress} start={a} end={b} dry={dry} reduce={reduce} />
  )
  return (
    <div ref={ref} className="vellum px-7 py-10 sm:px-12 sm:py-14">
      <div className="relative z-[1]">
        <p className="font-serif text-[1.4rem] leading-[1.55] sm:text-[1.6rem]">
          <Initial letter="I" style={reduce ? undefined : { opacity: capOpacity }} />
          {w(0, 0.03, 0.34, INK.body)}
        </p>
        <p className="mt-6 font-serif text-[1.15rem] leading-relaxed sm:text-[1.25rem]">
          {w(1, 0.36, 0.8, INK.second)}
        </p>
        <svg viewBox="0 0 120 12" className="mx-auto mt-8 block w-28" aria-hidden fill="none" stroke="#7a2620" strokeOpacity="0.55">
          <path d="M2 6 H48 M72 6 H118" strokeWidth="0.8" />
          <path d="M60 1 L65 6 L60 11 L55 6 Z" strokeWidth="1" />
        </svg>
        <p className="mt-6 text-center font-display text-[clamp(0.95rem,0.9rem+0.25vw,1.05rem)] tracking-[0.22em] uppercase">
          {w(2, 0.82, 1, INK.rubric)}
        </p>
      </div>
    </div>
  )
}

/* ───────────── The mounting frame ───────────── */

/** Arched crest above the manuscript, with an inscription cut into its tympanum. */
function Crest({ inscription }) {
  return (
    <div className="relative mx-[-6px] h-[clamp(84px,11vw,132px)] sm:mx-[-10px]">
      <svg viewBox="0 0 600 140" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="crest-stone" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#4a3828" />
            <stop offset="0.6" stopColor="#3a2b1f" />
            <stop offset="1" stopColor="#2c2018" />
          </linearGradient>
        </defs>
        <path d={cuspedArchPath(600, 140, 11)} fill="url(#crest-stone)" />
        <path
          d={cuspedArchPath(560, 118, 11)}
          transform="translate(20 22)"
          fill="rgba(0,0,0,.18)"
          stroke="rgba(176,141,79,.4)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        <path d={cuspedArchPath(600, 140, 11)} fill="none" stroke="rgba(255,228,186,.16)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      <p lang="sa" className="engraved absolute inset-x-0 bottom-[12%] text-center font-deva text-[clamp(1rem,1.9vw,1.4rem)] [word-spacing:0.5em]">
        {inscription}
      </p>
    </div>
  )
}

/** Narrow carved pilaster beside the manuscript. */
function Pilaster() {
  return (
    <div className="hidden w-5 shrink-0 sm:block" aria-hidden>
      <div className="mx-auto h-full w-full bg-linear-to-r from-[#2b2017] via-[#3b2c20] to-[#22190f] shadow-[inset_1px_0_0_rgba(255,228,186,.1),inset_-1px_0_0_rgba(0,0,0,.5)]">
        <div className="mx-auto h-full w-px bg-black/50 shadow-[1px_0_0_rgba(255,228,186,.06)]" />
      </div>
    </div>
  )
}

/** Brass pin holding a corner of the vellum to the frame. */
function Pin({ className }) {
  return (
    <span
      className={`absolute z-[2] h-2.5 w-2.5 rounded-full bg-[radial-gradient(circle_at_35%_35%,#f1dca6,#9c7a3e_60%,#4d3a1c)] shadow-[0_1px_2px_rgba(0,0,0,.7)] ${className}`}
      aria-hidden
    />
  )
}

/* ───────────── Alcoves ───────────── */

function Alcove({ k, v, delay }) {
  return (
    <Reveal delay={delay} className="alcove">
      <div className="alcove-recess px-6 pt-14 pb-7 text-center">
        <svg viewBox="0 0 24 14" className="absolute top-[14px] left-1/2 w-6 -translate-x-1/2 text-brass" aria-hidden fill="currentColor">
          <path d="M12 0 Q16 7 12 14 Q8 7 12 0Z" />
          <path d="M12 14 Q4 12 0 6 Q8 6 12 14Z M12 14 Q20 12 24 6 Q16 6 12 14Z" opacity="0.7" />
        </svg>
        <dt className="type-label text-[clamp(0.78rem,0.75rem+0.12vw,0.84rem)] text-gold-warm">{k}</dt>
        <dd className="mt-3 font-serif text-[1.08rem] leading-relaxed text-ivory/85">
          <Pending value={v} />
        </dd>
      </div>
    </Reveal>
  )
}

export default function About() {
  const { openRegister } = useRegister()
  const stages = competitionConfig.rounds.length
  const d = eventConfig.dates
  const exp = eventConfig.expectedParticipation

  const facts = [
    {
      k: 'What is a CTF?',
      v: 'A Capture The Flag is a security contest: solve challenges in cryptography, forensics, exploitation and more to uncover hidden "flags" and score points.',
    },
    { k: 'Organised by', v: hostLine() },
    { k: 'Why compete', v: eventConfig.purpose.join(' · ') + '.' },
    { k: 'Who can participate', v: `${eventConfig.eligibility}. Teams of ${eventConfig.teamSize}.` },
    {
      k: 'Two stages',
      v: `Online Qualifier on ${formatShortDate(d.qualifierRound)}; the top ${eventConfig.finalists} teams meet at the Onsite Grand Finals, ${eventConfig.venue}, on ${formatShortDate(d.finalRound)}.`,
    },
    { k: 'Registration fee', v: `${eventConfig.registrationFee} ${eventConfig.registrationFeeUnit}` },
    {
      k: 'Expected participation',
      v: `${exp.teams} teams and ${exp.participants} participants expected (projected, not confirmed registrations).`,
    },
  ]
  const left = facts.slice(0, 3)
  const right = facts.slice(3)

  return (
    <section id="about" aria-labelledby="about-title" className="relative overflow-hidden py-32 sm:py-44">
      {/* the chamber: a maroon-lit back wall with a great arch behind the throne-place of the manuscript */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(50% 45% at 50% 52%, rgba(96,28,40,.32), transparent 75%)' }}
        aria-hidden
      />
      <ArchFrame
        className="pointer-events-none absolute top-[14%] left-1/2 hidden h-[82%] w-[min(900px,70vw)] -translate-x-1/2 opacity-30 lg:block"
        stroke="#8f6f3a"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="about-title" kicker="About Ashwamedha" title="The Call of the Kingdom" />

        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.15fr)_minmax(0,1fr)] lg:gap-8 xl:gap-12">
          {/* centre: the mounted manuscript */}
          <div className="lg:order-2">
            <Reveal>
              <Crest inscription="ज्ञानं शक्तिः" />
              <div className="stone-frame flex gap-2 sm:gap-3">
                <Pilaster />
                <div className="relative min-w-0 flex-1">
                  <Pin className="top-2 left-2" />
                  <Pin className="top-2 right-2" />
                  <Pin className="bottom-2 left-2" />
                  <Pin className="right-2 bottom-2" />
                  <Manuscript />
                </div>
                <Pilaster />
              </div>
              {/* plinth */}
              <div className="stone-frame mx-[-6px] grid grid-cols-3 gap-2 sm:mx-[-10px] sm:gap-3">
                <Stat value={stages} label="Stages" />
                <Stat value={challengeConfig.length} label="Domains" />
                <Stat value={eventConfig.finalists} label="Finalist teams" />
              </div>
              <div className="mx-[-14px] h-3 bg-linear-to-b from-[#2a1f16] to-[#1a130e] shadow-[0_18px_30px_-14px_rgba(0,0,0,.9)] sm:mx-[-20px]" aria-hidden />
            </Reveal>
            <div className="mt-10 text-center">
              <RoyalButton onClick={() => openRegister()}>Register now</RoyalButton>
            </div>
          </div>

          {/* side alcoves */}
          <dl className="grid gap-6 sm:grid-cols-2 lg:order-1 lg:grid-cols-1 lg:pt-24">
            {left.map((f, i) => (
              <Alcove key={f.k} k={f.k} v={f.v} delay={i * 0.08} />
            ))}
          </dl>
          <dl className="grid gap-6 sm:grid-cols-2 lg:order-3 lg:grid-cols-1 lg:pt-24">
            {right.map((f, i) => (
              <Alcove key={f.k} k={f.k} v={f.v} delay={i * 0.08} />
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
