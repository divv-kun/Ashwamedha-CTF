/**
 * THE TRIALS OF THE REALM: a royal processional corridor.
 *
 * Every milestone of the competition stands as its own carved stone stele
 * along the corridor floor, joined by a thin antique-brass inlay that is
 * laid in as you scroll. Steles light up as the inlay reaches them; the
 * next upcoming milestone keeps a warm lamp burning above it. Behind them
 * the corridor recedes through a sequence of cusped arches to a vanishing
 * point. The two official stages are detailed below.
 */
import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import SectionHeading from '../shared/SectionHeading'
import Pending from '../shared/Pending'
import { FramedPanel } from '../shared/Ornament'
import { cuspedArchPath } from '../shared/Architecture'
import { competitionConfig } from '../../config/competitionConfig'
import { eventConfig } from '../../config/eventConfig'
import { useNextMilestone } from '../../hooks/useCountdown'
import { formatEventDate, formatShortDate } from '../../utils/links'

const dateOf = (key) => formatEventDate(eventConfig.dates[key])
const MILESTONES = competitionConfig.milestones.map((m) => ({ ...m, iso: eventConfig.dates[m.key] }))
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

/* ───────────── The corridor in perspective ───────────── */

/** Arches receding to a vanishing point, with the floor joints converging beneath them. */
function CorridorDepth() {
  const W = 1200
  const H = 620
  const vx = W / 2
  const vy = H * 0.5
  const arches = [1, 0.74, 0.54, 0.39, 0.28, 0.2]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="corr-glow" cx="50%" cy="50%" r="40%">
          <stop offset="0" stopColor="#f2c98a" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#a8622e" stopOpacity="0.12" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="corr-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1d13" stopOpacity="0" />
          <stop offset="1" stopColor="#3a2a1c" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      {/* far light at the end of the corridor */}
      <rect width={W} height={H} fill="url(#corr-glow)" />
      {/* floor */}
      <path d={`M0 ${H} L${vx} ${vy} L${W} ${H} Z`} fill="url(#corr-floor)" />
      {Array.from({ length: 13 }, (_, i) => {
        const x = (i / 12) * W
        return <path key={i} d={`M${x} ${H} L${vx} ${vy}`} stroke="rgba(0,0,0,.35)" strokeWidth="1" />
      })}
      {arches.map((s, i) => {
        const aw = 1000 * s
        const ah = 560 * s
        const x = vx - aw / 2
        const y = vy - ah * 0.62
        const pier = 34 * s
        // floor course at the foot of each arch
        const fy = y + ah
        return (
          <g key={i} opacity={1 - i * 0.12}>
            <path d={`M${vx - (vx * (fy - vy)) / (H - vy)} ${fy} H${vx + (vx * (fy - vy)) / (H - vy)}`} stroke="rgba(0,0,0,.4)" strokeWidth="1" />
            {/* piers */}
            <rect x={x - pier} y={y + ah * 0.3} width={pier} height={ah * 0.7} fill="#1d140e" />
            <rect x={x + aw} y={y + ah * 0.3} width={pier} height={ah * 0.7} fill="#1d140e" />
            <path
              d={cuspedArchPath(aw, ah * 0.72, 9)}
              transform={`translate(${x} ${y + ah * 0.28})`}
              fill="none"
              stroke="rgba(214,170,104,.32)"
              strokeWidth={Math.max(0.6, 1.6 * s)}
            />
            <path
              d={`M${x - pier} ${y + ah * 0.3} H${x + aw + pier}`}
              stroke="rgba(214,170,104,.22)"
              strokeWidth={Math.max(0.5, 3 * s)}
            />
          </g>
        )
      })}
    </svg>
  )
}

/* ───────────── A carved stone marker ───────────── */

/** Stele outline: an ogee top with two shoulders, cut from a single block. */
const STELE = 'M8 236 V70 Q8 56 20 50 Q26 26 50 14 Q60 8 60 0 Q60 8 70 14 Q94 26 100 50 Q112 56 112 70 V236 Z'

function Stele({ m, index, lit, active }) {
  return (
    <div className="relative mx-auto w-full max-w-[150px]">
      {/* the lamp above the active stele */}
      <div
        className={`pointer-events-none absolute -top-16 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full transition-opacity duration-1000 ${
          active ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ background: 'radial-gradient(circle, rgba(255,204,130,.34), rgba(255,170,90,.08) 45%, transparent 70%)' }}
        aria-hidden
      />
      {active && (
        <span
          className="absolute -top-7 left-1/2 block h-3 w-2 -translate-x-1/2 rounded-[50%_50%_45%_45%] bg-[radial-gradient(circle_at_50%_70%,#fff3cf,#f3b55f_55%,#b4561f)]"
          style={{ animation: 'flicker 2.4s ease-in-out infinite' }}
          aria-hidden
        />
      )}
      <div className="relative aspect-[120/236]">
        <svg viewBox="0 0 120 236" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          <defs>
            <linearGradient id={`stele-${index}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={lit ? '#5a4330' : '#3d2e21'} />
              <stop offset="0.55" stopColor={lit ? '#45331f' : '#2e2219'} />
              <stop offset="1" stopColor="#21180f" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="238" rx="62" ry="6" fill="rgba(0,0,0,.6)" />
          <path d={STELE} fill={`url(#stele-${index})`} style={{ transition: 'fill 0.8s' }} />
          <path d={STELE} fill="none" stroke="rgba(255,228,186,.14)" strokeWidth="1" />
          {/* recessed panel with a brass inlay border */}
          <path
            d="M20 226 V78 Q20 66 30 62 Q36 42 60 28 Q84 42 90 62 Q100 66 100 78 V226 Z"
            fill="rgba(0,0,0,.28)"
            stroke={lit ? 'rgba(214,176,112,.75)' : 'rgba(176,141,79,.32)'}
            strokeWidth="1"
            style={{ transition: 'stroke 0.8s' }}
          />
          {/* lotus boss at the crown */}
          <g transform="translate(60 46)" fill={lit ? '#d6b070' : '#8f6f3a'} style={{ transition: 'fill 0.8s' }}>
            <path d="M0 -9 Q4 -2 0 6 Q-4 -2 0 -9Z" />
            <path d="M0 6 Q-9 4 -11 -3 Q-4 -2 0 6Z M0 6 Q9 4 11 -3 Q4 -2 0 6Z" opacity="0.75" />
          </g>
          {/* plinth */}
          <rect x="2" y="226" width="116" height="10" fill="#2a1f16" />
          <rect x="2" y="226" width="116" height="1" fill="rgba(255,228,186,.12)" />
        </svg>
        <div className="absolute inset-x-[20%] top-[30%] bottom-[8%] flex flex-col items-center text-center">
          <span
            className={`font-display text-[clamp(1.3rem,1.1rem+0.6vw,1.7rem)] leading-none transition-colors duration-700 ${
              lit ? 'text-metal' : 'text-brass/70'
            }`}
          >
            {ROMAN[index]}
          </span>
          <span className="mt-3 h-px w-6 bg-brass/50" aria-hidden />
        </div>
      </div>
    </div>
  )
}

/* ───────────── The section ───────────── */

export default function Trials() {
  const corridor = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: corridor, offset: ['start 80%', 'end 60%'] })
  const fill = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  const n = MILESTONES.length
  const [reached, setReached] = useState(reduce ? n : -1)
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (reduce) return
    const r = Math.floor(v * (n - 1) + 0.02)
    if (r !== reached) setReached(r)
  })

  const next = useNextMilestone(MILESTONES)?.milestone
  const [round, setRound] = useState(competitionConfig.rounds[0].id)
  const r = competitionConfig.rounds.find((x) => x.id === round)

  return (
    <section id="trials" aria-labelledby="trials-title" className="relative overflow-hidden py-24 sm:py-32">
      {/* the corridor receding behind the markers */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 hidden h-[880px] opacity-80 md:block"
        style={{
          maskImage: 'linear-gradient(180deg, transparent, black 30%, black 62%, transparent)',
          WebkitMaskImage: 'linear-gradient(180deg, transparent, black 30%, black 62%, transparent)',
        }}
        aria-hidden
      >
        <CorridorDepth />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          id="trials-title"
          compact
          kicker="Competition format"
          title="The Trials of the Realm"
          intro={`Two trials stand between you and the crown. Only the top ${eventConfig.finalists} teams pass from the first to the second.`}
        />

        {/* processional of markers */}
        <div ref={corridor} className="@container relative mx-auto max-w-6xl">
          {/* brass inlay: horizontal on desktop, vertical on mobile */}
          <div
            className="absolute right-[10%] left-[10%] hidden h-[3px] md:block"
            style={{ top: 'calc(min(150px, (100cqw - 4rem) / 5) * 1.967 * 0.62)' }}
            aria-hidden
          >
            <div className="h-full bg-black/60 shadow-[0_1px_0_rgba(255,228,186,.08)]" />
            <motion.div
              style={{ width: reduce ? '100%' : fill }}
              className="absolute inset-y-0 left-0 bg-linear-to-r from-[#7c5c2c] via-brass-light to-[#e8cf94] shadow-[0_0_10px_rgba(226,190,120,.45)]"
            />
          </div>
          <div className="absolute top-4 bottom-4 left-[38px] w-[3px] md:hidden" aria-hidden>
            <div className="h-full bg-black/60" />
            <motion.div
              style={{ height: reduce ? '100%' : fill }}
              className="absolute inset-x-0 top-0 bg-linear-to-b from-[#7c5c2c] via-brass-light to-[#e8cf94]"
            />
          </div>

          <ol className="relative grid gap-6 md:grid-cols-5 md:gap-4">
            {MILESTONES.map((m, i) => {
              const lit = i <= reached
              const active = next?.key === m.key
              return (
                <motion.li
                  key={m.key}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.9, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className="grid grid-cols-[78px_1fr] items-center gap-5 md:block md:text-center"
                  aria-current={active ? 'step' : undefined}
                >
                  <div className={`${m.major ? '' : 'md:scale-[0.86]'} origin-bottom`}>
                    <Stele m={m} index={i} lit={lit} active={active} />
                  </div>
                  <div className="md:mt-5">
                    <p className={`type-label transition-colors duration-700 ${lit ? 'text-gold-warm' : 'text-gold/70'}`}>{m.label}</p>
                    <p className={`mt-1.5 font-serif text-lg transition-colors duration-700 ${lit ? 'text-ivory' : 'text-ivory/70'}`}>
                      <Pending value={formatShortDate(m.iso)} />
                    </p>
                    {m.place && <p className="type-note mt-0.5 text-sand/80">{m.place}</p>}
                    {active && <p className="type-label mt-2 tracking-[0.3em] text-brass-light">Next on the path</p>}
                  </div>
                </motion.li>
              )
            })}
          </ol>
        </div>

        {/* the two stages in detail */}
        <div className="mt-20 sm:mt-24">
          <div role="tablist" aria-label="Competition rounds" className="mx-auto grid max-w-2xl grid-cols-2 gap-3">
            {competitionConfig.rounds.map((x) => {
              const on = round === x.id
              return (
                <button
                  key={x.id}
                  role="tab"
                  id={`tab-${x.id}`}
                  aria-selected={on}
                  aria-controls={`panel-${x.id}`}
                  onClick={() => setRound(x.id)}
                  className={`relative overflow-hidden px-3 pt-5 pb-4 text-center transition-colors duration-500 ${
                    on ? 'text-ivory' : 'text-sand hover:text-ivory'
                  }`}
                  style={{ clipPath: 'polygon(0 22%, 18% 6%, 50% 0, 82% 6%, 100% 22%, 100% 100%, 0 100%)' }}
                >
                  <span className={`absolute inset-0 ${on ? 'bg-linear-to-b from-[#6e1d2b] to-maroon' : 'stone-tile'}`} aria-hidden />
                  {on && (
                    <motion.span
                      layoutId="round-inlay"
                      className="absolute inset-x-6 bottom-2 h-px bg-brass-light"
                      transition={{ type: 'spring', stiffness: 400, damping: 36 }}
                      aria-hidden
                    />
                  )}
                  <span className="relative block type-label text-gold/80">{x.stage}</span>
                  <span className="relative mt-1 block font-display text-[13px] tracking-[0.16em] uppercase sm:text-[15px]">{x.name}</span>
                </button>
              )
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={r.id}
              id={`panel-${r.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${r.id}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45 }}
              className="mt-8"
            >
              <FramedPanel outer="mx-auto max-w-4xl" className="px-6 py-10 sm:px-12">
                <p className="text-center font-serif text-2xl text-gold-warm italic">{r.title}</p>
                <p className="type-note mx-auto mt-2 max-w-xl text-center text-sand/85">{r.summary}</p>
                <dl className="mt-8 grid gap-x-10 sm:grid-cols-2">
                  {r.details.map((d) => (
                    <div key={d.label} className="groove-b flex items-baseline justify-between gap-6 py-4">
                      <dt className="type-label text-sand">{d.label}</dt>
                      <dd className="text-right font-serif text-lg text-ivory">
                        <Pending value={d.dateKey ? dateOf(d.dateKey) : d.value} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </FramedPanel>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
