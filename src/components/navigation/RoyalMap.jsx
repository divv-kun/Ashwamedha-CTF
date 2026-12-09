/**
 * The Royal Map: each section of the site is a place in the kingdom.
 * Desktop shows an illustrated plan; small screens get a list.
 */
import { motion } from 'framer-motion'
import { NAV } from '../../config/navigation'
import RoyalButton from '../shared/RoyalButton'

const paths = NAV.slice(1).map((n) => `M50 88 Q${(50 + n.x) / 2} ${(88 + n.y) / 2 + 6} ${n.x} ${n.y}`)

export default function RoyalMap({ active, onGo, onRegister }) {
  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col px-5 pt-20 pb-28 sm:px-8">
      <p className="text-center font-sans text-[11px] font-semibold tracking-[0.42em] text-gold uppercase">
        The Royal Map
      </p>
      <h2 className="mt-3 text-center font-display text-3xl tracking-wide sm:text-4xl">Explore the Kingdom</h2>

      {/* Illustrated plan (md+) */}
      <div className="relative mx-auto mt-10 hidden aspect-[16/10] w-full md:block">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <radialGradient id="map-glow" cx="50%" cy="55%" r="60%">
              <stop offset="0" stopColor="#4a101b" stopOpacity="0.55" />
              <stop offset="1" stopColor="#0e0b09" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="100" height="100" fill="url(#map-glow)" />
          <rect x="3" y="4" width="94" height="92" fill="none" stroke="#c9a45c" strokeOpacity="0.35" strokeWidth="0.25" vectorEffect="non-scaling-stroke" />
          <rect x="5" y="6.5" width="90" height="87" fill="none" stroke="#c9a45c" strokeOpacity="0.2" strokeDasharray="1 1.4" vectorEffect="non-scaling-stroke" />
          {paths.map((d, i) => (
            <motion.path
              key={i}
              d={d}
              fill="none"
              stroke="#c9a45c"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="3 4"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, delay: 0.1 + i * 0.05 }}
            />
          ))}
        </svg>
        {NAV.map((n, i) => (
          <motion.button
            key={n.id}
            onClick={() => onGo(n.id)}
            className="group absolute -translate-x-1/2 -translate-y-1/2 text-center"
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 + i * 0.05 }}
            aria-current={active === n.id ? 'location' : undefined}
          >
            <span
              className={`mx-auto mb-2 block h-4 w-4 rotate-45 border transition-all group-hover:scale-125 ${
                active === n.id ? 'border-gold-warm bg-gold shadow-[0_0_18px_rgba(228,199,131,.8)]' : 'border-gold bg-maroon'
              }`}
            />
            <span className="block font-display text-sm tracking-wider whitespace-nowrap text-ivory group-hover:text-gold-warm">
              {n.place}
            </span>
            <span className="block font-sans text-[10px] tracking-[0.25em] text-sand/70 uppercase">{n.label}</span>
          </motion.button>
        ))}
      </div>

      {/* List (small screens) */}
      <ul className="mt-10 grid gap-2 md:hidden">
        {NAV.map((n, i) => (
          <motion.li key={n.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
            <button
              onClick={() => onGo(n.id)}
              className={`flex w-full items-baseline justify-between border-b border-gold/15 py-3.5 text-left ${
                active === n.id ? 'text-gold-warm' : 'text-ivory'
              }`}
              aria-current={active === n.id ? 'location' : undefined}
            >
              <span className="font-display text-lg tracking-wide">{n.place}</span>
              <span className="font-sans text-[10px] tracking-[0.25em] text-sand/70 uppercase">{n.label}</span>
            </button>
          </motion.li>
        ))}
      </ul>

      <div className="mt-10 text-center">
        <RoyalButton onClick={onRegister} size="lg">
          Register for the quest
        </RoyalButton>
      </div>
    </div>
  )
}
