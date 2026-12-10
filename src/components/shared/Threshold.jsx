/**
 * Architectural thresholds between sections. Each section is entered
 * through the element that suits the space beyond it:
 *
 *  lintel   carved beam on corbels: into a corridor
 *  arcade   row of cusped arches: into a hall of gateways
 *  jali     pierced stone screen: into an inner chamber
 *  dais     receding steps: up to the treasury
 *  cornice  moulded cornice with lotus drops: into a court
 *
 * Ornament repeats at a fixed scale (SVG patterns), so nothing stretches
 * on wide screens. The only motion: the band settles into place once as
 * it enters the view.
 */
import { useId } from 'react'
import { motion } from 'framer-motion'

const STONE = '#33261b'
const STONE_LIT = 'rgba(255,228,186,0.12)'
const SHADOW = 'rgba(0,0,0,0.55)'
const BRASS = '#9a7a42'

function Lintel({ id }) {
  return (
    <svg width="100%" height="64" aria-hidden>
      <defs>
        <pattern id={`${id}-dentil`} width="18" height="10" patternUnits="userSpaceOnUse">
          <rect x="2" width="11" height="10" fill={STONE} />
          <rect x="2" width="11" height="1" fill={STONE_LIT} />
        </pattern>
        <pattern id={`${id}-corbel`} width="320" height="26" patternUnits="userSpaceOnUse" x="50%">
          <path d="M140 0 H180 V6 Q172 8 170 14 Q166 22 160 26 Q154 22 150 14 Q148 8 140 6 Z" fill={STONE} />
          <path d="M160 9 Q164 14 160 20 Q156 14 160 9 Z" fill={BRASS} opacity="0.7" />
        </pattern>
      </defs>
      <rect y="6" width="100%" height="22" fill={STONE} />
      <rect y="6" width="100%" height="1" fill={STONE_LIT} />
      <rect y="27" width="100%" height="1" fill={SHADOW} />
      <rect y="16.5" width="100%" height="1" fill={BRASS} opacity="0.5" />
      <rect y="28" width="100%" height="10" fill={`url(#${id}-dentil)`} />
      <rect y="38" width="100%" height="26" fill={`url(#${id}-corbel)`} />
    </svg>
  )
}

function Arcade({ id }) {
  return (
    <svg width="100%" height="84" aria-hidden>
      <defs>
        <pattern id={`${id}-arch`} width="96" height="84" patternUnits="userSpaceOnUse" x="50%">
          {/* spandrel with a cusped opening cut from it */}
          <path
            d="M0 0 H96 V84 H86 V58 Q86 40 76 32 Q78 26 72 22 Q68 14 60 14 Q56 8 48 6 Q40 8 36 14 Q28 14 24 22 Q18 26 20 32 Q10 40 10 58 V84 H0 Z"
            fill={STONE}
          />
          <path
            d="M86 84 V58 Q86 40 76 32 Q78 26 72 22 Q68 14 60 14 Q56 8 48 6 Q40 8 36 14 Q28 14 24 22 Q18 26 20 32 Q10 40 10 58 V84"
            fill="none"
            stroke={BRASS}
            strokeWidth="1"
            opacity="0.55"
          />
          <rect x="0" width="1" height="84" fill={STONE_LIT} />
        </pattern>
      </defs>
      <rect width="100%" height="84" fill={`url(#${id}-arch)`} />
      <rect width="100%" height="1" fill={STONE_LIT} />
    </svg>
  )
}

function Jali({ id }) {
  return (
    <svg width="100%" height="56" aria-hidden>
      <defs>
        <pattern id={`${id}-jali`} width="28" height="28" patternUnits="userSpaceOnUse" x="50%">
          <rect width="28" height="28" fill={STONE} />
          <path d="M14 3 L25 14 L14 25 L3 14 Z" fill="#120c08" />
          <circle cx="14" cy="14" r="4" fill={STONE} />
          <path d="M14 3 L25 14 L14 25 L3 14 Z" fill="none" stroke={BRASS} strokeWidth="0.6" opacity="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="6" fill={STONE} />
      <rect width="100%" height="1" fill={STONE_LIT} />
      <rect y="6" width="100%" height="42" fill={`url(#${id}-jali)`} />
      <rect y="48" width="100%" height="8" fill={STONE} />
      <rect y="48" width="100%" height="1" fill={SHADOW} />
    </svg>
  )
}

function Dais() {
  const steps = [
    { y: 0, inset: '16%' },
    { y: 14, inset: '8%' },
    { y: 28, inset: '0%' },
  ]
  return (
    <div className="relative h-[46px]" aria-hidden>
      {steps.map((s, i) => (
        <div
          key={i}
          className="absolute h-[14px]"
          style={{
            top: s.y,
            left: s.inset,
            right: s.inset,
            background: `linear-gradient(180deg, #3d2e21, ${STONE})`,
            boxShadow: `inset 0 1px 0 ${STONE_LIT}, inset 0 -1px 0 ${SHADOW}`,
          }}
        >
          {i === 1 && <div className="absolute inset-x-[10%] top-1/2 h-px" style={{ background: BRASS, opacity: 0.6 }} />}
        </div>
      ))}
    </div>
  )
}

function Cornice({ id }) {
  return (
    <svg width="100%" height="48" aria-hidden>
      <defs>
        <pattern id={`${id}-lotus`} width="40" height="18" patternUnits="userSpaceOnUse" x="50%">
          <path d="M20 0 Q27 6 20 16 Q13 6 20 0 Z" fill={STONE} />
          <path d="M20 4 Q23 8 20 12 Q17 8 20 4 Z" fill={BRASS} opacity="0.55" />
        </pattern>
      </defs>
      <rect width="100%" height="10" fill={STONE} />
      <rect width="100%" height="1" fill={STONE_LIT} />
      <rect y="10" width="100%" height="6" fill="#2a1f16" />
      <rect y="15" width="100%" height="1" fill={SHADOW} />
      <rect y="18" width="100%" height="2" fill={STONE} />
      <rect y="18" width="100%" height="1" fill={BRASS} opacity="0.45" />
      <rect y="20" width="100%" height="18" fill={`url(#${id}-lotus)`} />
    </svg>
  )
}

const KINDS = { lintel: Lintel, arcade: Arcade, jali: Jali, dais: Dais, cornice: Cornice }

export default function Threshold({ kind = 'cornice' }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const K = KINDS[kind]
  return (
    <motion.div
      aria-hidden
      className="relative z-2 drop-shadow-[0_10px_14px_rgba(0,0,0,.55)]"
      initial={{ opacity: 0, y: -10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <K id={id} />
    </motion.div>
  )
}
