/**
 * THE TREASURES OF VICTORY: a treasure-chamber podium of gold, silver
 * and bronze medallions. Amounts stay as placeholders until confirmed.
 */
import { motion } from 'framer-motion'
import SectionHeading from '../shared/SectionHeading'
import Pending from '../shared/Pending'
import Reveal from '../shared/Reveal'
import { prizeConfig } from '../../config/prizeConfig'

const METALS = {
  gold: { a: '#fff0c2', b: '#e4c783', c: '#a77f35', glow: 'rgba(228,199,131,.55)' },
  silver: { a: '#ffffff', b: '#c9ced6', c: '#7c838e', glow: 'rgba(210,216,224,.35)' },
  bronze: { a: '#f6cfa6', b: '#c58a55', c: '#7a4a24', glow: 'rgba(197,138,85,.4)' },
}

function Medallion({ metal, rank, size = 150 }) {
  const m = METALS[metal]
  const id = `med-${metal}`
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden className="drop-shadow-[0_20px_40px_rgba(0,0,0,.6)]">
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor={m.a} />
          <stop offset="0.45" stopColor={m.b} />
          <stop offset="1" stopColor={m.c} />
        </radialGradient>
      </defs>
      {Array.from({ length: 24 }, (_, i) => (
        <path key={i} d="M80 2 L85 14 L75 14 Z" fill={`url(#${id})`} transform={`rotate(${i * 15} 80 80)`} />
      ))}
      <circle cx="80" cy="80" r="64" fill={`url(#${id})`} />
      <circle cx="80" cy="80" r="56" fill="none" stroke={m.c} strokeWidth="1.5" />
      <circle cx="80" cy="80" r="50" fill="none" stroke={m.a} strokeWidth="0.8" strokeDasharray="2 3" opacity="0.8" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M80 36 Q88 52 80 62 Q72 52 80 36 Z" fill={m.c} opacity="0.35" transform={`rotate(${i * 45} 80 80)`} />
      ))}
      <text x="80" y="94" textAnchor="middle" fontFamily="Cinzel, serif" fontWeight="700" fontSize="40" fill={m.c}>
        {['I', 'II', 'III'][rank - 1]}
      </text>
    </svg>
  )
}

export default function Prizes() {
  const order = [prizeConfig.podium[1], prizeConfig.podium[0], prizeConfig.podium[2]]
  const extras = [...prizeConfig.trackAwards, ...prizeConfig.specialAwards]

  return (
    <section id="prizes" aria-labelledby="prizes-title" className="relative overflow-hidden py-28 sm:py-36">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(50% 45% at 50% 60%, rgba(201,164,92,.22), transparent 70%), linear-gradient(180deg,#171411 0%, #22140d 50%, #171411 100%)',
        }}
        aria-hidden
      />
      <div className="absolute inset-0 jali-bg opacity-[0.04]" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="prizes-title" kicker="Prize pool" title="The Treasures of Victory" />

        <Reveal className="text-center">
          <p className="font-sans text-[11px] tracking-[0.4em] text-sand uppercase">Total prize pool</p>
          <p className="mt-3 font-display text-[clamp(2.6rem,8vw,5.5rem)] leading-none font-bold text-gold-sheen">
            {prizeConfig.totalPrizePool || 'To be revealed'}
          </p>
        </Reveal>

        <ol className="mt-20 grid items-end gap-14 md:grid-cols-3 md:gap-6">
          {order.map((p, i) => {
            const isFirst = p.rank === 1
            const m = METALS[p.metal]
            return (
              <motion.li
                key={p.rank}
                className={`flex flex-col items-center text-center ${isFirst ? 'md:-translate-y-6' : ''} ${
                  isFirst ? 'order-first md:order-none' : ''
                }`}
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 1, delay: [0.15, 0, 0.3][i], ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative"
                >
                  <div className="absolute inset-0 rounded-full blur-2xl" style={{ background: m.glow }} aria-hidden />
                  <div className="relative">
                    <Medallion metal={p.metal} rank={p.rank} size={isFirst ? 180 : 140} />
                  </div>
                </motion.div>
                {/* plinth */}
                <div
                  className={`relative mt-6 w-full max-w-[280px] border-t-2 bg-linear-to-b from-[#2b1d14] to-[#1a120d] px-6 pt-6 ${
                    isFirst ? 'pb-14' : 'pb-9'
                  }`}
                  style={{ borderColor: m.b }}
                >
                  <p className="font-display text-sm tracking-[0.3em] uppercase" style={{ color: m.b }}>
                    {p.title}
                  </p>
                  <p className="mt-3 font-display text-3xl font-semibold text-ivory">
                    <Pending value={p.amount} />
                  </p>
                  {p.perks && <p className="mt-2 font-sans text-sm text-sand">{p.perks}</p>}
                </div>
              </motion.li>
            )
          })}
        </ol>

        {extras.length > 0 && (
          <Reveal className="mt-20">
            <h3 className="text-center font-display text-xl tracking-[0.2em] text-gold-warm uppercase">Honours of the court</h3>
            <ul className="mx-auto mt-8 grid max-w-4xl gap-3 sm:grid-cols-2">
              {extras.map((a) => (
                <li key={a.title} className="flex items-baseline justify-between gap-6 border-b border-gold/15 py-4">
                  <span className="font-serif text-lg text-ivory">{a.title}</span>
                  <span className="font-display text-gold-warm">
                    <Pending value={a.amount} />
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  )
}
