/**
 * THE ROYAL TREASURY: the prize pool. Struck gold, silver and bronze coins
 * rest on stepped pedestals in a wood-panelled hall, first place raised
 * highest at the centre,
 * then the Honours of the Court (best writeup and individual awards)
 * presented separately in their own carved niches.
 */
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import SectionHeading from '../shared/SectionHeading'
import Pending from '../shared/Pending'
import Reveal from '../shared/Reveal'
import RoyalEmblem from '../shared/RoyalEmblem'
import { prizeConfig } from '../../config/prizeConfig'

const METALS = {
  gold: { a: '#f4e2ae', b: '#c9a35d', c: '#7d5c26', d: '#4a3412', glow: 'rgba(214,170,96,.30)' },
  silver: { a: '#f1f2f3', b: '#b3b8be', c: '#6b7179', d: '#3c4046', glow: 'rgba(190,196,204,.18)' },
  bronze: { a: '#ecc69a', b: '#ad7a4b', c: '#6a4220', d: '#3a220e', glow: 'rgba(176,120,72,.20)' },
}
const NUMERAL = ['I', 'II', 'III']

/** Relief: the same shape struck three times, lit from the upper left. */
function Relief({ m, children }) {
  return (
    <>
      <g fill={m.a} opacity="0.85" transform="translate(-0.9 -0.9)">{children}</g>
      <g fill={m.d} opacity="0.7" transform="translate(1.1 1.1)">{children}</g>
      <g fill={m.b}>{children}</g>
    </>
  )
}

/** A struck royal coin: reeded edge, raised rim, beaded border, sunken field and a lotus in relief. */
function Coin({ metal, rank }) {
  const m = METALS[metal]
  const id = `coin-${metal}`
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id={`${id}-rim`} cx="32%" cy="28%" r="85%">
          <stop offset="0" stopColor={m.a} />
          <stop offset="0.45" stopColor={m.b} />
          <stop offset="1" stopColor={m.c} />
        </radialGradient>
        <linearGradient id={`${id}-field`} x1="0.2" y1="0.1" x2="0.85" y2="0.95">
          <stop offset="0" stopColor={m.c} />
          <stop offset="0.55" stopColor={m.b} />
          <stop offset="1" stopColor={m.a} stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={`${id}-bevel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={m.d} />
          <stop offset="1" stopColor={m.a} />
        </linearGradient>
        <path id={`${id}-ring`} d="M100 100 m-66 0 a66 66 0 1 1 132 0 a66 66 0 1 1 -132 0" />
      </defs>
      {/* edge with reeding */}
      <circle cx="100" cy="100" r="98" fill={m.d} />
      {Array.from({ length: 140 }, (_, i) => (
        <path key={i} d="M100 2.5 V9" stroke={i % 2 ? m.c : m.b} strokeWidth="1.3" transform={`rotate(${(i * 360) / 140} 100 100)`} />
      ))}
      {/* raised rim */}
      <circle cx="100" cy="100" r="91" fill={`url(#${id}-rim)`} />
      {/* sunken field, bevelled where it meets the rim */}
      <circle cx="100" cy="100" r="80" fill={`url(#${id}-field)`} />
      <circle cx="100" cy="100" r="80" fill="none" stroke={`url(#${id}-bevel)`} strokeWidth="2.2" />
      {/* beaded border */}
      {Array.from({ length: 56 }, (_, i) => (
        <circle key={i} cx="100" cy="24.5" r="1.5" fill={m.a} opacity="0.8" transform={`rotate(${(i * 360) / 56} 100 100)`} />
      ))}
      {/* legend around the field */}
      <text fontFamily="'Marcellus SC', serif" fontSize="10" fill={m.d} opacity="0.85">
        <textPath href={`#${id}-ring`} startOffset="0" textLength="408" lengthAdjust="spacing">
          ASHWAMEDHA ✦ CAPTURE THE FLAG ✦ ASHWAMEDHA ✦ CAPTURE THE FLAG ✦
        </textPath>
      </text>
      <circle cx="100" cy="100" r="58" fill="none" stroke={m.c} strokeWidth="0.8" opacity="0.7" />
      {/* lotus in relief */}
      <Relief m={m}>
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d="M100 46 Q109 62 100 76 Q91 62 100 46 Z" transform={`rotate(${i * 45} 100 100)`} />
        ))}
      </Relief>
      <circle cx="100" cy="100" r="27" fill={`url(#${id}-field)`} />
      <circle cx="100" cy="100" r="27" fill="none" stroke={m.a} strokeWidth="1" opacity="0.7" />
      <Relief m={m}>
        <text x="100" y="112" textAnchor="middle" fontFamily="'Cinzel Decorative', serif" fontWeight="700" fontSize={rank === 3 ? 26 : 32}>
          {NUMERAL[rank - 1]}
        </text>
      </Relief>
    </svg>
  )
}

/** The coin, tilting toward the pointer, with a slow glint crossing its face. */
function TreasureCoin({ metal, rank, className }) {
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-16, 16]), { stiffness: 120, damping: 18 })
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), { stiffness: 120, damping: 18 })
  const move = (e) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => {
    mx.set(0)
    my.set(0)
  }
  return (
    <div className={`relative ${className}`} style={{ perspective: 700 }} onPointerMove={move} onPointerLeave={leave}>
      <div className="absolute inset-[-18%] rounded-full blur-2xl" style={{ background: METALS[metal].glow }} aria-hidden />
      <motion.div style={{ rotateX, rotateY }} className="relative h-full w-full drop-shadow-[0_22px_26px_rgba(0,0,0,.7)]">
        <Coin metal={metal} rank={rank} />
        <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full" aria-hidden>
          <span
            className="absolute inset-y-[-20%] left-0 w-1/3 bg-linear-to-r from-transparent via-white/35 to-transparent mix-blend-overlay"
            style={{ animation: `sheen-sweep ${7 + rank}s ease-in-out ${rank * 0.8}s infinite` }}
          />
        </span>
      </motion.div>
    </div>
  )
}

/** A stepped sandstone pedestal with an engraved brass plaque on its face. */
function Pedestal({ p, height }) {
  const m = METALS[p.metal]
  return (
    <div className="flex w-full flex-col items-center">
      {/* cap */}
      <div className="h-3 w-[86%] bg-linear-to-b from-[#5a4532] to-[#3a2b1e] shadow-[inset_0_1px_0_rgba(255,228,186,.25)]" />
      <div className="h-2 w-[80%] bg-[#2a1f16] shadow-[inset_0_-1px_0_rgba(0,0,0,.5)]" />
      {/* body */}
      <div
        className="relative flex w-[74%] flex-col items-center justify-start bg-linear-to-r from-[#2c2118] via-[#45342a] to-[#251b13] px-3 pt-5 shadow-[inset_1px_0_0_rgba(255,228,186,.1),inset_-1px_0_0_rgba(0,0,0,.5)]"
        style={{ minHeight: height }}
      >
        <div className="brass-plate w-full max-w-[220px] px-3 py-3 text-center">
          <span className="rivet absolute top-1.5 left-1.5 h-1.5 w-1.5" aria-hidden />
          <span className="rivet absolute top-1.5 right-1.5 h-1.5 w-1.5" aria-hidden />
          <span className="rivet absolute bottom-1.5 left-1.5 h-1.5 w-1.5" aria-hidden />
          <span className="rivet absolute right-1.5 bottom-1.5 h-1.5 w-1.5" aria-hidden />
          <p className="brass-plate-text type-label tracking-[0.28em]">{p.title}</p>
          <p className="brass-plate-text mt-1 font-display text-[clamp(1.5rem,1.3rem+0.8vw,1.95rem)] leading-tight tracking-[0.03em]">
            <Pending value={p.amount} />
          </p>
        </div>
        {p.perks && <p className="mt-3 font-serif text-lg text-sand italic">{p.perks}</p>}
        <span className="absolute inset-x-3 top-0 h-px" style={{ background: m.b, opacity: 0.5 }} aria-hidden />
      </div>
      {/* plinth steps */}
      <div className="h-3 w-[86%] bg-linear-to-b from-[#4a3828] to-[#2e2219] shadow-[inset_0_1px_0_rgba(255,228,186,.18)]" />
      <div className="h-3 w-full bg-linear-to-b from-[#3d2e21] to-[#231a12] shadow-[inset_0_1px_0_rgba(255,228,186,.14),0_16px_26px_-10px_rgba(0,0,0,.9)]" />
    </div>
  )
}

/** A brass oil lamp hanging on a chain from the treasury ceiling. */
function HangingLamp({ className }) {
  return (
    <div className={`pointer-events-none absolute top-0 ${className}`} aria-hidden>
      <svg viewBox="0 0 40 160" className="h-full w-full">
        <path d="M20 0 V112" stroke="#6b5130" strokeWidth="1.2" strokeDasharray="3 2" />
        <path d="M8 112 H32 L28 124 Q20 132 12 124 Z" fill="#8f6f3a" />
        <path d="M8 112 H32" stroke="#d6b778" strokeWidth="1" />
        <path d="M20 132 V142" stroke="#8f6f3a" strokeWidth="1.5" />
      </svg>
      <span
        className="absolute top-[63%] left-1/2 h-[7%] w-[16%] -translate-x-1/2 rounded-[50%_50%_45%_45%] bg-[radial-gradient(circle_at_50%_70%,#fff3cf,#f3b55f_55%,#b4561f)]"
        style={{ animation: 'flicker 2.8s ease-in-out infinite' }}
      />
      <span className="absolute top-[45%] left-1/2 h-[60%] w-[400%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,200,120,.16),transparent_65%)]" />
    </div>
  )
}

export default function Prizes() {
  const order = [prizeConfig.podium[1], prizeConfig.podium[0], prizeConfig.podium[2]]
  const extras = prizeConfig.specialAwards

  return (
    <section id="prizes" aria-labelledby="prizes-title" className="relative overflow-hidden pb-32 sm:pb-44">
      {/* ── the treasury wall: wood panelling lit from above, down to the pedestals' feet ── */}
      <div className="relative pt-32 sm:pt-44">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div
            className="wood absolute inset-0 opacity-60"
            style={{ maskImage: 'linear-gradient(180deg, transparent, black 22%)', WebkitMaskImage: 'linear-gradient(180deg, transparent, black 22%)' }}
          />
          {/* carved panel divisions */}
          <div
            className="absolute inset-x-0 top-[20%] bottom-0 opacity-50"
            style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 calc(16.66% - 6px), rgba(0,0,0,.5) calc(16.66% - 6px) calc(16.66% - 4px), rgba(255,214,160,.07) calc(16.66% - 4px) calc(16.66% - 3px), transparent calc(16.66% - 3px) 16.66%)' }}
          />
          <div className="lamp-pool absolute inset-0" />
          <div className="absolute inset-0 bg-[radial-gradient(75%_70%_at_50%_45%,transparent_40%,rgba(14,10,7,.7))]" />
        </div>
        <HangingLamp className="left-[12%] hidden h-48 w-10 md:block" />
        <HangingLamp className="right-[12%] hidden h-48 w-10 md:block" />

        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeading id="prizes-title" kicker="Prize pool" title="The Treasures of Victory" />

          <Reveal className="text-center">
            <p className="type-inscription text-sand">Total prize pool</p>
            <p className="mt-3 font-royal text-[clamp(2.4rem,7.5vw,5.2rem)] leading-none font-bold text-gold-sheen drop-shadow-[0_4px_18px_rgba(0,0,0,.6)]">
              {prizeConfig.totalPrizePool || 'To be revealed'}
            </p>
            <p className="mt-4 font-serif text-lg text-sand italic">
              Three podium places for teams, and {["no", "one", "two", "three", "four"][extras.length] ?? extras.length} honours of the court.
            </p>
          </Reveal>

        <h3 className="sr-only font-display">Team podium</h3>
        <ol className="mt-16 grid items-end gap-14 md:mt-20 md:grid-cols-3 md:gap-2 lg:gap-6">
          {order.map((p, i) => {
            const isFirst = p.rank === 1
            return (
              <motion.li
                key={p.rank}
                className={`flex flex-col items-center text-center ${isFirst ? 'order-first md:order-none' : ''}`}
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 1, delay: [0.15, 0, 0.3][i], ease: [0.22, 1, 0.36, 1] }}
              >
                <TreasureCoin
                  metal={p.metal}
                  rank={p.rank}
                  className={isFirst ? 'h-[clamp(170px,18vw,220px)] w-[clamp(170px,18vw,220px)]' : 'h-[clamp(130px,13vw,160px)] w-[clamp(130px,13vw,160px)]'}
                />
                {/* cradle */}
                <div className="mt-2 h-2 w-16 rounded-t-full bg-linear-to-b from-[#c2a065] to-[#6b5130]" aria-hidden />
                <Pedestal p={p} height={{ 1: 'clamp(110px,13vw,170px)', 2: 'clamp(84px,9vw,118px)', 3: 'clamp(70px,6.5vw,88px)' }[p.rank]} />
              </motion.li>
            )
          })}
        </ol>
        </div>
      </div>

      {/* ── the sandstone floor of the treasury ── */}
      <div className="relative">
        <div className="h-3 bg-linear-to-b from-[#4a3828] to-[#2a1f16] shadow-[0_8px_18px_rgba(0,0,0,.65)]" aria-hidden />
        <div className="pointer-events-none absolute inset-x-0 top-3 h-72 bg-linear-to-b from-[#3a2a1c]/60 to-transparent" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        {extras.length > 0 && (
          <div className="mt-28">
            <Reveal className="text-center">
              <p className="type-inscription text-sand">Beyond the podium</p>
              <h3 className="type-heading mt-3 text-[clamp(1.5rem,1.25rem+1vw,1.9rem)] tracking-[0.14em] text-gold-warm uppercase">Honours of the Court</h3>
            </Reveal>
            <ul className="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-3">
              {extras.map((a, i) => (
                <Reveal as="li" key={a.id} delay={i * 0.1} className="alcove">
                  <div className="alcove-recess flex h-full flex-col items-center px-6 pt-12 pb-8 text-center">
                    <RoyalEmblem kind={a.kind} className="h-16 w-16 text-gold-warm" />
                    <p className="type-label mt-5 text-sand">{a.awardedTo}</p>
                    <p className="type-heading mt-2 text-[clamp(1.15rem,1.08rem+0.3vw,1.3rem)] text-ivory">{a.title}</p>
                    <p className="mt-3 font-display text-[clamp(1.75rem,1.55rem+0.8vw,2.1rem)] tracking-[0.04em] text-gold-sheen">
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
      </div>
    </section>
  )
}
