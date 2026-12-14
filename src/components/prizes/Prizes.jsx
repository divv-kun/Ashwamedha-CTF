/**
 * THE CHAKRAVARTIN'S TREASURY: the prize pool as an emperor's treasure.
 * A burgundy treasury chamber in a carved stone border holds one artefact,
 * the Royal Treasure Mandala, whose three rings are the three podium
 * places. Hovering (or tapping) a ring lights it and unrolls its account on
 * the parchment beside it; the three engraved selectors below the mandala
 * do the same for keyboard and screen-reader users, and list every amount
 * at a glance. The Honours of the Court follow in their own niches.
 * Every value comes from prizeConfig; nothing is invented.
 */
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Pending from '../shared/Pending'
import Reveal from '../shared/Reveal'
import RoyalEmblem from '../shared/RoyalEmblem'
import { OrnamentDivider, RubricCorner } from '../shared/Ornament'
import TreasureMandala from './TreasureMandala'
import { prizeConfig } from '../../config/prizeConfig'
import { uiSound } from '../../audio/uiSounds'
import './treasury.css'

const ROMAN = ['I', 'II', 'III']
const COUNT = ['no', 'one', 'two', 'three', 'four']
/** Swatch for each ring in the selectors: ruby-gold, silver-gold, bronze. */
const SWATCH = {
  1: 'radial-gradient(circle at 40% 35%, #ff9aa6, #c0213a 45%, #5a0a18), #c0213a',
  2: 'radial-gradient(circle at 40% 35%, #f6f1e2, #bdb39a 50%, #6a6250)',
  3: 'radial-gradient(circle at 40% 35%, #f0c690, #a8703f 50%, #4e2c12)',
}

/** A brass pot brimming with coins: a small treasure motif for the chamber floor. */
function CoinPot({ className = '' }) {
  return (
    <svg viewBox="0 0 80 90" className={className} aria-hidden>
      <defs>
        <linearGradient id="pot-brass" x1="0" x2="1">
          <stop offset="0" stopColor="#4d3216" />
          <stop offset="0.35" stopColor="#c9a052" />
          <stop offset="0.6" stopColor="#8a6428" />
          <stop offset="1" stopColor="#3a250f" />
        </linearGradient>
      </defs>
      {/* coins heaped at the mouth */}
      {[
        [26, 22], [34, 17], [42, 15], [50, 18], [56, 23], [30, 26], [40, 22], [48, 25],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="6" ry="3.2" fill={i % 2 ? '#e8c879' : '#c9a052'} stroke="#6e4b1c" strokeWidth="0.6" />
      ))}
      <path d="M18 30 H62 Q60 36 54 38 Q72 50 66 68 Q60 84 40 84 Q20 84 14 68 Q8 50 26 38 Q20 36 18 30 Z" fill="url(#pot-brass)" />
      <path d="M18 30 H62" stroke="#f0d79a" strokeWidth="1.2" />
      <path d="M16 56 Q40 64 64 56" stroke="#3a250f" strokeWidth="1" fill="none" />
      <path d="M17 60 Q40 68 63 60" stroke="#e0c07a" strokeWidth="0.7" fill="none" opacity="0.7" />
      <circle cx="40" cy="66" r="3.4" fill="#b8243a" stroke="#e8c879" strokeWidth="0.8" />
      <ellipse cx="40" cy="86" rx="24" ry="3" fill="rgba(0,0,0,.45)" />
    </svg>
  )
}

/** The parchment account of the selected place. */
function Account({ p }) {
  const first = p.rank === 1
  return (
    <div className="vellum relative px-7 pt-12 pb-10 sm:px-10" id="treasure-account" aria-live="polite">
      <RubricCorner className="top-4 left-4" />
      <RubricCorner className="top-4 right-4 -scale-x-100" />
      <RubricCorner className="bottom-4 left-4 -scale-y-100" />
      <RubricCorner className="right-4 bottom-4 -scale-100" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={p.rank}
          className="relative z-[1] flex flex-col items-center text-center"
          initial={{ opacity: 0, y: 8, clipPath: 'inset(0 0 100% 0)' }}
          animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className={`account-seal ${first ? 'is-ruby' : ''} font-display`} aria-hidden>
            {ROMAN[p.rank - 1]}
          </span>
          <p className="type-inscription ink-rubric mt-5">Team podium</p>
          <h3 className="ink type-heading mt-2 text-[clamp(1.6rem,1.3rem+1vw,2.1rem)]">{p.title}</h3>
          <svg viewBox="0 0 120 12" className="mt-4 block w-24" aria-hidden fill="none" stroke="#7a2620" strokeOpacity="0.55">
            <path d="M2 6 H48 M72 6 H118" strokeWidth="0.8" />
            <path d="M60 1 L65 6 L60 11 L55 6 Z" strokeWidth="1" />
          </svg>
          <p className={`mt-4 font-royal text-[clamp(2.3rem,1.8rem+2.2vw,3.4rem)] leading-none font-bold ${first ? 'text-[#8a1626]' : 'ink'}`}>
            <Pending value={p.amount} />
          </p>
          {p.perks && <p className="ink-soft mt-4 font-serif text-lg italic">{p.perks}</p>}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default function Prizes() {
  const podium = prizeConfig.podium
  const extras = prizeConfig.specialAwards
  const [active, setActive] = useState(1)
  const selected = podium.find((p) => p.rank === active) || podium[0]
  const pick = (rank) => {
    if (rank !== active) uiSound('press')
    setActive(rank)
  }
  const legend = `THE TREASURY OF THE CHAKRAVARTIN ✦ TOTAL PRIZE POOL ${prizeConfig.totalPrizePool || ''} ✦ ASHWAMEDHA ✦ THE TREASURES OF VICTORY ✦ TOTAL PRIZE POOL ${prizeConfig.totalPrizePool || ''} ✦ ASHWAMEDHA ✦`

  return (
    <section id="prizes" aria-labelledby="prizes-title" className="relative overflow-hidden py-24 sm:py-32">
      <div className="relative mx-auto max-w-6xl px-3 sm:px-8">
        {/* the treasury chamber: burgundy sandstone within a carved border */}
        <div className="treasury-border">
          <div className="treasury-chamber relative overflow-hidden px-4 pt-16 pb-14 sm:px-10 sm:pt-20 sm:pb-16">
            <div className="lamp-pool pointer-events-none absolute inset-0" aria-hidden />
            {/* treasure set down on the chamber floor */}
            <CoinPot className="pointer-events-none absolute bottom-5 left-6 hidden w-14 xl:block" />
            <CoinPot className="pointer-events-none absolute right-6 bottom-5 hidden w-14 -scale-x-100 xl:block" />

            {/* the engraved title */}
            <header className="relative text-center">
              <p className="type-inscription flex items-center justify-center gap-3 text-gold">
                <span className="h-1.5 w-1.5 rotate-45 bg-gold/70" aria-hidden />
                Prize pool
                <span className="h-1.5 w-1.5 rotate-45 bg-gold/70" aria-hidden />
              </p>
              <h2 id="prizes-title" className="treasury-title type-heading mt-4 text-[clamp(2rem,1.2rem+3.4vw,3.8rem)] uppercase">
                The Treasures of Victory
              </h2>
              <OrnamentDivider className="mt-5" width={260} />
              <p className="type-inscription mt-6 text-sand">Total prize pool</p>
              <p className="mt-2 font-royal text-[clamp(2rem,1.5rem+2.6vw,3.6rem)] leading-none font-bold text-gold-sheen">
                {prizeConfig.totalPrizePool || 'To be revealed'}
              </p>
              <p className="mt-3 font-serif text-lg text-sand italic">
                Three podium places for teams, and {COUNT[extras.length] ?? extras.length} honours of the court.
              </p>
            </header>

            {/* the artefact, its account, and the selectors. Phones read them in that
                order, so a tapped ring's account sits just below it. */}
            <div className="relative mt-12 grid items-center gap-x-12 gap-y-8 lg:mt-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
              <div className="mx-auto w-full max-w-[540px] lg:col-start-1 lg:row-start-1" onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(1)}>
                <TreasureMandala active={active} onHover={setActive} onPick={pick} legend={legend} className="w-full" />
              </div>

              <div className="mx-auto w-full max-w-md lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-none">
                <Account p={selected} />
              </div>

              {/* every place and amount, reachable by keyboard and touch */}
              <div className="mx-auto w-full max-w-[540px] lg:col-start-1 lg:row-start-2">
                <h3 className="sr-only">Team podium</h3>
                <ol className="grid grid-cols-3 gap-2 sm:gap-3">
                  {podium.map((p) => (
                    <li key={p.rank}>
                      <button
                        type="button"
                        aria-pressed={active === p.rank}
                        aria-controls="treasure-account"
                        onClick={() => pick(p.rank)}
                        onMouseEnter={() => setActive(p.rank)}
                        onFocus={() => setActive(p.rank)}
                        className="treasure-key flex h-full w-full flex-col items-center gap-1.5 px-2 pt-3 pb-3 text-center"
                      >
                        <span className="h-4 w-4 rounded-full shadow-[0_0_0_1px_rgba(0,0,0,.5),0_0_0_3px_rgba(201,164,92,.35)]" style={{ background: SWATCH[p.rank] }} aria-hidden />
                        <span className="type-label text-sand">{p.title}</span>
                        <span className="font-display text-[clamp(1rem,0.9rem+0.5vw,1.25rem)] tracking-[0.04em] text-gold-warm">
                          <Pending value={p.amount} />
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
                <p className="type-note mt-3 text-center text-sand/60">
                  <span className="hidden [@media(hover:hover)]:inline">Hover over</span>
                  <span className="[@media(hover:hover)]:hidden">Tap</span> a ring of the mandala to read its account.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── the Honours of the Court ── */}
        {extras.length > 0 && (
          <div className="mt-24">
            <Reveal className="text-center">
              <p className="type-inscription text-sand">Beyond the podium</p>
              <h3 className="type-heading mt-3 text-[clamp(1.5rem,1.25rem+1vw,1.9rem)] tracking-[0.14em] text-gold-warm uppercase">Honours of the Court</h3>
            </Reveal>
            <ul className="mx-auto mt-10 grid max-w-5xl gap-5 px-2 md:grid-cols-3">
              {extras.map((a, i) => (
                <Reveal as="li" key={a.id} delay={i * 0.1} className="alcove halo-host lift">
                  <div className="alcove-recess flex h-full flex-col items-center px-6 pt-12 pb-8 text-center">
                    <span className="halo inset-x-0 top-0 h-40 rounded-t-full bg-[radial-gradient(60%_80%_at_50%_0%,rgba(255,200,130,.16),transparent)]" aria-hidden />
                    <RoyalEmblem kind={a.kind} className="relative h-16 w-16 text-gold-warm" />
                    <p className="type-label mt-5 text-sand">{a.awardedTo}</p>
                    <p className="type-heading mt-2 text-[clamp(1.15rem,1.08rem+0.3vw,1.3rem)] text-ivory">{a.title}</p>
                    <p className="relative mt-3 font-display text-[clamp(1.75rem,1.55rem+0.8vw,2.1rem)] tracking-[0.04em] text-gold-sheen">
                      <Pending value={a.amount} />
                    </p>
                    {a.note && <p className="mt-3 font-serif text-[1.05rem] leading-snug text-ivory/75 italic">{a.note}</p>}
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
