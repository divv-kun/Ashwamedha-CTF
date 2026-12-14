/**
 * THE ROYAL TREASURY: the prize pool, shown as the kingdom's treasure.
 * A sandstone vault hall framed by carved pillars; each podium place rests
 * in its own cusped-arch vault on a velvet cushion, first place in the
 * tallest vault at the centre, its value engraved on a jewelled brass
 * plaque below. The Honours of the Court follow in their own niches.
 * Light, not motion, answers the pointer: a lamp-glow rises in the vault
 * and a glint crosses the metal. All values come from prizeConfig.
 */
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import SectionHeading from '../shared/SectionHeading'
import Pending from '../shared/Pending'
import Reveal from '../shared/Reveal'
import RoyalEmblem from '../shared/RoyalEmblem'
import { ArchNiche, CarvedPillar } from '../shared/Architecture'
import { prizeConfig } from '../../config/prizeConfig'
import './treasury.css'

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

/**
 * The coin, tilting a little toward a mouse pointer. Critically damped, so
 * it settles without overshoot; the glint crosses it only on hover.
 */
function TreasureCoin({ metal, rank, className }) {
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const settle = { stiffness: 160, damping: 30 }
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), settle)
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), settle)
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
      <motion.div style={{ rotateX, rotateY }} className="relative h-full w-full drop-shadow-[0_18px_20px_rgba(0,0,0,.7)]">
        <Coin metal={metal} rank={rank} />
        <span className="sheen sheen-strong rounded-full" style={{ clipPath: 'circle(50% at 50% 50%)' }} aria-hidden />
      </motion.div>
    </div>
  )
}

/** A small cabochon set into the plaque: ruby, pearl and amber for the three places. */
const GEMS = {
  gold: ['#f0a0a8', '#b82840', '#4e0a18'],
  silver: ['#ffffff', '#ddd8cf', '#8f897f'],
  bronze: ['#ffd49a', '#c26a22', '#5a2a0a'],
}
function Gem({ metal, className = '' }) {
  const [hi, mid, lo] = GEMS[metal]
  return (
    <svg viewBox="0 0 24 18" className={className} aria-hidden>
      <defs>
        <radialGradient id={`gem-${metal}`} cx="38%" cy="32%" r="70%">
          <stop offset="0" stopColor={hi} />
          <stop offset="0.5" stopColor={mid} />
          <stop offset="1" stopColor={lo} />
        </radialGradient>
      </defs>
      {/* the bezel, then the stone */}
      <ellipse cx="12" cy="9" rx="11.5" ry="8.5" fill="#6b5130" />
      <ellipse cx="12" cy="9" rx="10.5" ry="7.5" fill="#d9bf86" />
      <ellipse cx="12" cy="9" rx="8.5" ry="6" fill={`url(#gem-${metal})`} />
      <ellipse cx="9.5" cy="6.5" rx="2.6" ry="1.4" fill="#fff" opacity="0.55" />
    </svg>
  )
}

/** A velvet cushion the coin rests on, gold-corded with tassels. */
function Cushion({ className = '' }) {
  return (
    <svg viewBox="0 0 160 40" className={className} aria-hidden>
      <defs>
        <radialGradient id="velvet" cx="50%" cy="30%" r="70%">
          <stop offset="0" stopColor="#8a2434" />
          <stop offset="0.6" stopColor="#5a1220" />
          <stop offset="1" stopColor="#2e0810" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="34" rx="74" ry="5" fill="rgba(0,0,0,.55)" />
      <path d="M10 22 Q12 8 80 8 Q148 8 150 22 Q148 34 80 34 Q12 34 10 22 Z" fill="url(#velvet)" />
      <path d="M12 22 Q14 31 80 31 Q146 31 148 22" fill="none" stroke="#c2a065" strokeWidth="1.4" strokeDasharray="3 2" opacity="0.85" />
      {[10, 150].map((x) => (
        <g key={x} fill="#c2a065">
          <circle cx={x} cy="22" r="2.6" />
          <path d={`M${x - 2.5} 24 H${x + 2.5} L${x + 3.5} 36 H${x - 3.5} Z`} opacity="0.85" />
        </g>
      ))}
    </svg>
  )
}

/** The jewelled brass plaque on a vault's stepped sandstone pedestal. */
function Plaque({ p, first }) {
  return (
    <div className="flex w-full flex-col items-center">
      <div className="h-2.5 w-[92%] bg-linear-to-b from-[#5a4532] to-[#3a2b1e] shadow-[inset_0_1px_0_rgba(255,228,186,.22)]" />
      <div className="relative flex w-[84%] justify-center bg-linear-to-r from-[#2c2118] via-[#45342a] to-[#251b13] px-3 pt-4 pb-5 shadow-[inset_1px_0_0_rgba(255,228,186,.1),inset_-1px_0_0_rgba(0,0,0,.5)]">
        <div className={`brass-plate ${p.metal === 'silver' ? 'plate-silver' : p.metal === 'bronze' ? 'plate-bronze' : ''} relative w-full max-w-[240px] px-4 pt-5 pb-3 text-center`}>
          <Gem metal={p.metal} className={`absolute -top-2.5 left-1/2 -translate-x-1/2 ${first ? 'w-7' : 'w-6'}`} />
          <span className="rivet absolute bottom-1.5 left-1.5 h-1.5 w-1.5" aria-hidden />
          <span className="rivet absolute right-1.5 bottom-1.5 h-1.5 w-1.5" aria-hidden />
          <p className="brass-plate-text type-label tracking-[0.28em]">{p.title}</p>
          <p className={`brass-plate-text mt-1 font-display leading-tight tracking-[0.03em] ${first ? 'text-[clamp(1.7rem,1.45rem+0.9vw,2.2rem)]' : 'text-[clamp(1.45rem,1.3rem+0.6vw,1.8rem)]'}`}>
            <Pending value={p.amount} />
          </p>
          <span className="sheen" aria-hidden />
        </div>
      </div>
      {p.perks && <p className="mt-3 font-serif text-lg text-sand italic">{p.perks}</p>}
      <div className="h-2.5 w-full bg-linear-to-b from-[#4a3828] to-[#2e2219] shadow-[inset_0_1px_0_rgba(255,228,186,.16),0_14px_24px_-10px_rgba(0,0,0,.9)]" />
    </div>
  )
}

/** One treasure vault: the arched niche holding the coin, the plaque beneath. */
function Vault({ p, delay }) {
  const first = p.rank === 1
  const m = METALS[p.metal]
  return (
    <motion.li
      className={`vault sheen-host halo-host flex flex-col items-center ${first ? 'order-first md:order-none' : ''}`}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <ArchNiche
        w={200}
        h={first ? 270 : 236}
        cusps={first ? 11 : 9}
        rim={first ? 13 : 11}
        lit={first ? 0.2 : 0.12}
        className={first ? 'w-[min(78vw,300px)]' : 'w-[min(70vw,250px)]'}
        innerClassName="flex flex-col items-center justify-end pb-[9%]"
      >
        {/* lamplight that gathers in the vault on hover */}
        <span className="halo inset-x-[6%] top-[18%] bottom-0 rounded-t-full" style={{ background: `radial-gradient(55% 50% at 50% 55%, ${m.glow}, transparent 75%)` }} aria-hidden />
        <div className="vault-treasure relative flex w-full flex-col items-center">
          <TreasureCoin metal={p.metal} rank={p.rank} className={first ? 'w-[62%]' : 'w-[58%]'} />
          <Cushion className="-mt-[9%] w-[78%]" />
        </div>
      </ArchNiche>
      <Plaque p={p} first={first} />
    </motion.li>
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
        style={{ transformOrigin: '50% 90%', animation: 'flicker 3.1s ease-in-out infinite' }}
      />
      <span className="absolute top-[45%] left-1/2 h-[60%] w-[400%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,200,120,.16),transparent_65%)]" />
    </div>
  )
}

const COUNT = ['no', 'one', 'two', 'three', 'four']

export default function Prizes() {
  const order = [prizeConfig.podium[1], prizeConfig.podium[0], prizeConfig.podium[2]]
  const extras = prizeConfig.specialAwards

  return (
    <section id="prizes" aria-labelledby="prizes-title" className="relative overflow-hidden pb-28 sm:pb-40">
      <div className="relative pt-28 sm:pt-40">
        {/* the vault hall: sandstone coursing lit from above, pillars at either hand */}
        <div className="treasury-wall pointer-events-none absolute inset-0" aria-hidden>
          <div className="lamp-pool absolute inset-0" />
          <div className="absolute inset-0 bg-[radial-gradient(70%_65%_at_50%_45%,transparent_45%,rgba(14,10,7,.75))]" />
        </div>
        <CarvedPillar className="pointer-events-none absolute bottom-0 left-[3%] hidden h-[88%] opacity-80 lg:block" />
        <CarvedPillar className="pointer-events-none absolute right-[3%] bottom-0 hidden h-[88%] opacity-80 lg:block" />
        <HangingLamp className="left-[13%] hidden h-48 w-10 md:block" />
        <HangingLamp className="right-[13%] hidden h-48 w-10 md:block" />

        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeading id="prizes-title" kicker="Prize pool" title="The Treasures of Victory" />

          {/* the treasury's engraved lintel: the whole pool */}
          <Reveal className="mx-auto max-w-xl">
            <div className="treasury-lintel sheen-host relative px-6 pt-7 pb-8 text-center sm:px-12">
              <p className="type-inscription text-sand">Total prize pool</p>
              <p className="mt-3 font-royal text-[clamp(2.4rem,7vw,4.8rem)] leading-none font-bold text-gold-sheen drop-shadow-[0_4px_18px_rgba(0,0,0,.6)]">
                {prizeConfig.totalPrizePool || 'To be revealed'}
              </p>
              <p className="mt-4 font-serif text-lg text-sand italic">
                Three podium places for teams, and {COUNT[extras.length] ?? extras.length} honours of the court.
              </p>
            </div>
          </Reveal>

          <h3 className="sr-only font-display">Team podium</h3>
          <ol className="mt-16 grid items-end justify-items-center gap-14 md:mt-20 md:grid-cols-3 md:gap-4 lg:gap-8">
            {order.map((p, i) => (
              <Vault key={p.rank} p={p} delay={[0.15, 0, 0.3][i]} />
            ))}
          </ol>
        </div>
      </div>

      {/* the sandstone floor of the treasury */}
      <div className="relative">
        <div className="h-3 bg-linear-to-b from-[#4a3828] to-[#2a1f16] shadow-[0_8px_18px_rgba(0,0,0,.65)]" aria-hidden />
        <div className="pointer-events-none absolute inset-x-0 top-3 h-72 bg-linear-to-b from-[#3a2a1c]/60 to-transparent" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          {extras.length > 0 && (
            <div className="mt-24">
              <Reveal className="text-center">
                <p className="type-inscription text-sand">Beyond the podium</p>
                <h3 className="type-heading mt-3 text-[clamp(1.5rem,1.25rem+1vw,1.9rem)] tracking-[0.14em] text-gold-warm uppercase">Honours of the Court</h3>
              </Reveal>
              <ul className="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-3">
                {extras.map((a, i) => (
                  <Reveal as="li" key={a.id} delay={i * 0.1} className="alcove halo-host sheen-host lift">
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
      </div>
    </section>
  )
}
