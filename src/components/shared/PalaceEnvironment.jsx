/**
 * One continuous palace interior behind every section, so the page reads
 * as a single place rather than a stack of separate backgrounds.
 *
 * Depth layers, back to front:
 *  1. warm sandstone base
 *  2. ashlar stone coursing (far wall, slowest)
 *  3. carved pilasters with niches down both sides (mid depth)
 *  4. clerestory light falling from the upper left (fixed, like the sun)
 *  5. vignette
 *
 * Layers 2 and 3 move at different rates with the page scroll. Static with
 * reduced motion. The light direction is shared with DustField.
 */
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

/** Angle (CSS degrees) and band position of the clerestory light. DustField reads these. */
export const LIGHT = { angle: 115, center: 0.34, width: 0.09 }

const enc = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

// Ashlar courses: staggered blocks, joints cut dark with a lit lower lip.
const COURSING = enc(
  `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='96'>
    <g fill='none' stroke-width='1'>
      <path d='M0 47.5 H240 M0 95.5 H240' stroke='rgba(0,0,0,0.38)'/>
      <path d='M0 48.5 H240 M0 0.5 H240' stroke='rgba(255,226,180,0.05)'/>
      <path d='M60.5 0 V48 M180.5 0 V48 M0.5 48 V96 M120.5 48 V96' stroke='rgba(0,0,0,0.32)'/>
      <path d='M61.5 0 V48 M181.5 0 V48 M1.5 48 V96 M121.5 48 V96' stroke='rgba(255,226,180,0.04)'/>
    </g>
  </svg>`,
)

// Pilaster with a cusped niche and a lotus capital, repeated down the wall.
const PILASTER = enc(
  `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='420'>
    <rect x='22' y='0' width='76' height='420' fill='rgba(60,44,30,0.55)'/>
    <path d='M22 0 V420 M98 0 V420' stroke='rgba(0,0,0,0.45)' stroke-width='2'/>
    <path d='M24 0 V420' stroke='rgba(255,228,186,0.08)'/>
    <path d='M36 330 V150 Q36 120 60 104 Q84 120 84 150 V330 Z' fill='rgba(10,7,5,0.55)'/>
    <path d='M36 330 V150 Q36 120 60 104 Q84 120 84 150 V330' fill='none' stroke='rgba(176,141,79,0.28)'/>
    <path d='M30 352 H90 M26 362 H94' stroke='rgba(0,0,0,0.5)' stroke-width='3'/>
    <path d='M30 354 H90' stroke='rgba(255,228,186,0.08)'/>
    <path d='M40 64 Q60 40 80 64 Q60 56 40 64 Z' fill='rgba(176,141,79,0.18)'/>
    <path d='M26 76 H94' stroke='rgba(0,0,0,0.5)' stroke-width='4'/>
  </svg>`,
)

export default function PalaceEnvironment() {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const far = useTransform(scrollY, (y) => `0px ${reduce ? 0 : -y * 0.12}px`)
  const mid = useTransform(scrollY, (y) => `0px ${reduce ? 0 : -y * 0.32}px`)

  const a = LIGHT.angle
  const c = LIGHT.center * 100
  const w = LIGHT.width * 100

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* 1. sandstone base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 80% at 50% 0%, #2a1e15 0%, #1d150f 55%, #130d09 100%)',
        }}
      />
      {/* 2. far wall coursing */}
      <motion.div
        className="absolute inset-0 opacity-70"
        style={{ backgroundImage: COURSING, backgroundSize: '240px 96px', backgroundPosition: far }}
      />
      {/* 3. pilasters down both sides (hidden on narrow screens) */}
      {['left-0', 'right-0 -scale-x-100'].map((side) => (
        <motion.div
          key={side}
          className={`absolute inset-y-0 hidden w-[120px] lg:block ${side}`}
          style={{ backgroundImage: PILASTER, backgroundSize: '120px 420px', backgroundRepeat: 'repeat-y', backgroundPosition: mid }}
        />
      ))}
      {/* 4. clerestory light */}
      <div
        className="absolute inset-0 mix-blend-screen"
        style={{
          background: `linear-gradient(${a}deg, transparent ${c - w * 2}%, rgba(255,214,160,.035) ${c - w}%, rgba(255,222,172,.075) ${c}%, rgba(255,214,160,.035) ${c + w}%, transparent ${c + w * 2}%)`,
        }}
      />
      {/* 5. vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(130%_100%_at_50%_45%,transparent_55%,rgba(8,5,3,.6))]" />
    </div>
  )
}
