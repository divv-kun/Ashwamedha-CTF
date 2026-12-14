/**
 * THE KINGDOM AWAITS: the closing scene. The courtyard at sunset with
 * the royal chariot waiting in the distance.
 */
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import RoyalButton from '../shared/RoyalButton'
import { Colonnade, PalaceSkyline } from '../shared/Architecture'
import { useRegister } from '../register/RegisterContext'
import { eventConfig } from '../../config/eventConfig'
import { formatShortDate } from '../../utils/links'

function DistantChariot() {
  return (
    <svg viewBox="0 0 220 80" className="h-full w-full" aria-hidden fill="#1a0e09">
      {/* three horses */}
      {[0, 14, 28].map((o) => (
        <g key={o} transform={`translate(${o} ${o / 7})`}>
          <path d="M20 40 Q30 30 48 32 L56 22 Q60 18 64 22 L62 30 Q58 34 56 38 L54 44 L50 56 L46 56 L48 46 L34 46 L28 58 L24 58 L26 46 Q18 46 20 40 Z" />
        </g>
      ))}
      {/* pole + chariot */}
      <path d="M80 44 L130 46" stroke="#1a0e09" strokeWidth="2" />
      <path d="M128 30 H170 V48 H128 Z" />
      <path d="M132 30 Q149 8 166 30 Z" />
      <circle cx="150" cy="56" r="14" fill="none" stroke="#1a0e09" strokeWidth="3" />
      <path d="M150 42 V70 M136 56 H164 M140 46 L160 66 M160 46 L140 66" stroke="#1a0e09" strokeWidth="1.2" />
      <path d="M168 30 V6 L186 12 L168 18" />
    </svg>
  )
}

export default function FinalCall() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { openRegister } = useRegister()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const sunY = useTransform(scrollYProgress, [0, 1], ['20%', '-10%'])
  const chariotX = useTransform(scrollYProgress, [0.1, 0.9], ['-6%', '6%'])

  return (
    <section ref={ref} aria-labelledby="final-title" className="relative flex min-h-[92svh] items-center overflow-hidden py-32">
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(180deg,#171411 0%,#4a1a12 30%,#b4552a 58%,#e9a456 72%,#2a140c 100%)' }}
        aria-hidden
      />
      <motion.div
        style={reduce ? undefined : { y: sunY }}
        className="absolute top-[38%] left-1/2 h-[46vmin] w-[46vmin] -translate-x-1/2 rounded-full"
        aria-hidden
      >
        <div className="h-full w-full rounded-full" style={{ background: 'radial-gradient(circle,#fff1c9 0%,#f6c56e 40%,rgba(233,164,86,0) 70%)' }} />
      </motion.div>
      <div className="absolute inset-x-0 bottom-[14%] h-[38%]" aria-hidden>
        <PalaceSkyline className="h-full w-full" fill="#2a120b" />
      </div>
      <motion.div style={reduce ? undefined : { x: chariotX }} className="absolute bottom-[12%] left-[58%] h-[9vmin] w-[26vmin]" aria-hidden>
        <DistantChariot />
      </motion.div>
      <div className="absolute inset-x-0 bottom-0 h-[30%]" aria-hidden>
        <Colonnade count={11} className="h-full w-full" fill="#140b07" stroke="rgba(228,199,131,.3)" />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_40%,transparent_30%,rgba(14,11,9,.7))]" aria-hidden />

      <div className="relative z-10 mx-auto max-w-4xl px-5 pb-[18svh] text-center">
        <motion.h2
          id="final-title"
          initial={{ opacity: 0, y: 30, letterSpacing: '0.22em' }}
          whileInView={{ opacity: 1, y: 0, letterSpacing: '0.05em' }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="font-royal text-[clamp(2.1rem,6.4vw,5.2rem)] leading-[1.05] font-bold text-ivory drop-shadow-[0_6px_30px_rgba(0,0,0,.5)]"
        >
          The Kingdom Awaits.
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 1 }}
          className="mx-auto mt-6 max-w-xl text-balance font-serif text-[clamp(1.3rem,1.15rem+0.6vw,1.6rem)] text-ivory/90 italic"
        >
          The trials have been set. The arena awaits. Will you answer the call?
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.65, duration: 1 }}
          className="mt-5 font-sans text-[11px] tracking-[0.3em] text-ivory/80 uppercase"
        >
          Online Qualifier · {formatShortDate(eventConfig.dates.qualifierRound)}
          <span className="mx-3 text-gold" aria-hidden>◆</span>
          Grand Finals · {formatShortDate(eventConfig.dates.finalRound)}, {eventConfig.venue}
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8, duration: 0.9 }}
          className="mt-10"
        >
          <RoyalButton size="lg" magnetic onClick={() => openRegister()}>
            Enter the arena: Register now
          </RoyalButton>
        </motion.div>
      </div>
    </section>
  )
}
