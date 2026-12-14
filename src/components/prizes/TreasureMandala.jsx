/**
 * The Royal Treasure Mandala: an antique-gold artefact in concentric rings.
 * Each prize place is one region of it, from the outside in:
 *   III  the bronze band of outward lotus petals
 *   II   the pale silver-gold band of cusped arches
 *   I    the gold core: a double lotus ringed with rubies, a great ruby
 *        at its heart
 * The frame carries an engraved legend. Pointer hover (mouse) or a tap
 * selects a region; the lit region is unveiled and glows, the others rest
 * in shadow. The artwork is decorative (aria-hidden): the real controls
 * are the buttons Prizes renders beside it.
 *
 * Only the sunburst aura behind the mandala turns, as its own composited
 * layer (no SVG repaint per frame), and only while the section is on
 * screen and motion is allowed.
 */
import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

const C = 300
const ease = [0.22, 1, 0.36, 1]

/** The three regions: inner and outer radius. Order matches rank. */
export const REGIONS = {
  1: { r0: 0, r1: 112 },
  2: { r0: 118, r1: 185 },
  3: { r0: 190, r1: 255 },
}

const circle = (r) => `M${C - r} ${C} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`
const annulus = (r0, r1) => (r0 ? `${circle(r1)} ${circle(r0)}` : circle(r1))

/** A petal pointing outward from radius a to radius b, half-width w at its base. */
const petal = (a, b, w) => {
  const m = C - (a + b) / 2
  return `M${C - w} ${C - a} Q${C - w * 1.25} ${m} ${C} ${C - b} Q${C + w * 1.25} ${m} ${C + w} ${C - a} Z`
}
const around = (n, offset = 0) => Array.from({ length: n }, (_, i) => offset + (i * 360) / n)

function Beads({ r, n, size, fill, offset = 0 }) {
  return around(n, offset).map((deg) => (
    <circle key={deg} cx={C} cy={C - r} r={size} fill={fill} transform={`rotate(${deg} ${C} ${C})`} />
  ))
}

function Ring({ r, stroke, width = 1, opacity = 1, dash }) {
  return <circle cx={C} cy={C} r={r} fill="none" stroke={stroke} strokeWidth={width} opacity={opacity} strokeDasharray={dash} />
}

/** Each region reveals from the centre outward when the section comes into view. */
const grow = {
  hidden: { opacity: 0, scale: 0.9 },
  shown: (i) => ({ opacity: 1, scale: 1, transition: { duration: 1.1, delay: 0.15 + i * 0.18, ease } }),
}

/** Lit band: a warm light centred in the region's ring, shown when it is active. */
function Glow({ rank, active, tint }) {
  const { r0, r1 } = REGIONS[rank]
  const mid = (r0 + r1) / 2 / C
  const id = `treasure-glow-${rank}`
  return (
    <>
      <defs>
        <radialGradient id={id} cx={C} cy={C} r={C} gradientUnits="userSpaceOnUse">
          {rank === 1 ? (
            <>
              <stop offset="0" stopColor={tint} stopOpacity="0.55" />
              <stop offset={r1 / C} stopColor={tint} stopOpacity="0.1" />
            </>
          ) : (
            <>
              <stop offset={r0 / C} stopColor={tint} stopOpacity="0" />
              <stop offset={mid} stopColor={tint} stopOpacity="0.32" />
              <stop offset={r1 / C} stopColor={tint} stopOpacity="0" />
            </>
          )}
        </radialGradient>
      </defs>
      <path
        d={annulus(r0, r1)}
        fillRule="evenodd"
        fill={`url(#${id})`}
        style={{ mixBlendMode: 'screen', opacity: active ? 1 : 0, transition: 'opacity .6s cubic-bezier(.22,1,.36,1)' }}
      />
      {/* the ring's rim catches the light */}
      <circle
        cx={C}
        cy={C}
        r={r1 - 1}
        fill="none"
        stroke="#ffe3a6"
        strokeWidth="1.6"
        style={{ opacity: active ? 0.85 : 0, transition: 'opacity .6s' }}
      />
    </>
  )
}

/** Shadow laid over a region at rest, lifted when it is selected. */
function Veil({ rank, active }) {
  const { r0, r1 } = REGIONS[rank]
  return (
    <path
      d={annulus(r0, r1)}
      fillRule="evenodd"
      fill="#0c0604"
      style={{ opacity: active ? 0 : 0.42, transition: 'opacity .6s cubic-bezier(.22,1,.36,1)' }}
    />
  )
}

export default function TreasureMandala({ active, onHover, onPick, legend, className = '' }) {
  const wrap = useRef(null)

  // Turn the aura only while visible.
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => el.toggleAttribute('data-visible', e.isIntersecting), { rootMargin: '80px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const hit = (rank) => ({
    d: annulus(REGIONS[rank].r0, REGIONS[rank].r1),
    fillRule: 'evenodd',
    fill: 'transparent',
    'data-cursor': 'hover',
    onPointerEnter: (e) => e.pointerType === 'mouse' && onHover(rank),
    onClick: () => onPick(rank),
  })

  return (
    <div ref={wrap} className={`treasure-mandala relative aspect-square ${className}`}>
      {/* the sunburst aura: the one slowly turning layer */}
      <div className="mandala-aura pointer-events-none absolute -inset-[9%]" aria-hidden>
        <svg viewBox="0 0 600 600" className="h-full w-full">
          {around(48).map((deg, i) => (
            <path
              key={deg}
              d={`M${C - (i % 2 ? 3 : 5)} ${C - 230} L${C} ${C - (i % 2 ? 282 : 298)} L${C + (i % 2 ? 3 : 5)} ${C - 230} Z`}
              fill="#c9a45c"
              opacity={i % 2 ? 0.16 : 0.28}
              transform={`rotate(${deg} ${C} ${C})`}
            />
          ))}
          <Ring r={226} stroke="#c9a45c" opacity={0.2} dash="1 5" />
        </svg>
      </div>
      {/* lamplight pooling on the artefact */}
      <div className="pointer-events-none absolute inset-[6%] rounded-full bg-[radial-gradient(circle_at_42%_36%,rgba(255,214,150,.16),transparent_62%)]" aria-hidden />

      <motion.svg
        viewBox="0 0 600 600"
        className="relative h-full w-full drop-shadow-[0_30px_40px_rgba(0,0,0,.65)]"
        aria-hidden
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, margin: '-80px' }}
      >
        <defs>
          <radialGradient id="tm-gold" cx="42%" cy="36%" r="70%">
            <stop offset="0" stopColor="#f3dfa6" />
            <stop offset="0.45" stopColor="#c9a052" />
            <stop offset="1" stopColor="#6e4b1c" />
          </radialGradient>
          <linearGradient id="tm-gold-petal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6e4b0" />
            <stop offset="0.55" stopColor="#c99d4e" />
            <stop offset="1" stopColor="#7a5520" />
          </linearGradient>
          <radialGradient id="tm-silver" cx={C} cy={C} r={190} gradientUnits="userSpaceOnUse">
            <stop offset="0.6" stopColor="#6d6656" />
            <stop offset="0.8" stopColor="#bdb39a" />
            <stop offset="1" stopColor="#6a6250" />
          </radialGradient>
          <linearGradient id="tm-silver-arch" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f2ecdc" />
            <stop offset="0.6" stopColor="#c8bc9e" />
            <stop offset="1" stopColor="#857a60" />
          </linearGradient>
          <radialGradient id="tm-bronze" cx={C} cy={C} r={258} gradientUnits="userSpaceOnUse">
            <stop offset="0.72" stopColor="#5a3418" />
            <stop offset="0.86" stopColor="#a8703f" />
            <stop offset="1" stopColor="#4e2c12" />
          </radialGradient>
          <linearGradient id="tm-bronze-petal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ecc08e" />
            <stop offset="0.6" stopColor="#b07642" />
            <stop offset="1" stopColor="#62391a" />
          </linearGradient>
          <radialGradient id="tm-frame" cx={C} cy={C} r={300} gradientUnits="userSpaceOnUse">
            <stop offset="0.86" stopColor="#3a1018" />
            <stop offset="0.93" stopColor="#5a1a26" />
            <stop offset="1" stopColor="#2a0a10" />
          </radialGradient>
          <radialGradient id="tm-ruby" cx="38%" cy="32%" r="72%">
            <stop offset="0" stopColor="#ffb0b8" />
            <stop offset="0.35" stopColor="#d0283f" />
            <stop offset="0.8" stopColor="#6e0a1c" />
            <stop offset="1" stopColor="#3a0410" />
          </radialGradient>
          <path id="tm-legend" d={`M${C} ${C} m-280 0 a280 280 0 1 1 560 0 a280 280 0 1 1 -560 0`} />
        </defs>

        {/* the dark setting the rings are mounted in */}
        <circle cx={C} cy={C} r={299} fill="#140906" />

        {/* ── the frame, with its engraved legend ── */}
        <motion.g variants={grow} custom={3}>
          <path d={annulus(262, 298)} fillRule="evenodd" fill="url(#tm-frame)" />
          <Ring r={297} stroke="#c9a45c" width={1.4} opacity={0.8} />
          <Ring r={263} stroke="#c9a45c" width={1.2} opacity={0.7} />
          <Beads r={292} n={96} size={1.3} fill="#d9bc7c" />
          <Beads r={268} n={96} size={1.3} fill="#d9bc7c" offset={1.875} />
          <text fontFamily="'Marcellus SC', serif" fontSize="12.5" fill="#e3c98d" letterSpacing="1">
            <textPath href="#tm-legend" startOffset="0" textLength="1740" lengthAdjust="spacing">
              {legend}
            </textPath>
          </text>
        </motion.g>

        {/* ── III: the bronze band of lotus petals ── */}
        <motion.g variants={grow} custom={2}>
          <path d={annulus(190, 255)} fillRule="evenodd" fill="url(#tm-bronze)" />
          <Ring r={254} stroke="#2a1608" width={2} />
          <Ring r={191} stroke="#2a1608" width={2} />
          <Beads r={196} n={60} size={1.6} fill="#e5b37a" />
          {around(24).map((deg) => (
            <g key={deg} transform={`rotate(${deg} ${C} ${C})`}>
              <path d={petal(202, 249, 11)} fill="url(#tm-bronze-petal)" stroke="#3c200c" strokeWidth="0.9" />
              <path d={`M${C} ${C - 206} V${C - 240}`} stroke="#6b3f1c" strokeWidth="0.8" />
            </g>
          ))}
          {around(24, 7.5).map((deg) => (
            <circle key={deg} cx={C} cy={C - 241} r="2.3" fill="#f0cfa0" stroke="#4a2810" strokeWidth="0.6" transform={`rotate(${deg} ${C} ${C})`} />
          ))}
          <Veil rank={3} active={active === 3} />
          <Glow rank={3} active={active === 3} tint="#ffbf7a" />
        </motion.g>

        {/* ── II: the silver-gold band of cusped arches ── */}
        <motion.g variants={grow} custom={1}>
          <path d={annulus(118, 185)} fillRule="evenodd" fill="url(#tm-silver)" />
          <Ring r={184} stroke="#2a2418" width={2} />
          <Ring r={119} stroke="#2a2418" width={2} />
          <Beads r={124} n={48} size={1.6} fill="#f2ead6" />
          {around(16).map((deg) => (
            <g key={deg} transform={`rotate(${deg} ${C} ${C})`}>
              <path d={petal(130, 178, 15)} fill="url(#tm-silver-arch)" stroke="#4a4232" strokeWidth="0.9" />
              <path d={petal(138, 166, 8)} fill="none" stroke="#6d6450" strokeWidth="0.8" />
              <circle cx={C} cy={C - 150} r="2" fill="#4a4232" />
            </g>
          ))}
          {around(16, 11.25).map((deg) => (
            <path
              key={deg}
              d={`M${C} ${C - 176} l4 6 l-4 6 l-4 -6 Z`}
              fill="#efe6cf"
              stroke="#4a4232"
              strokeWidth="0.6"
              transform={`rotate(${deg} ${C} ${C})`}
            />
          ))}
          <Veil rank={2} active={active === 2} />
          <Glow rank={2} active={active === 2} tint="#fff1c8" />
        </motion.g>

        {/* ── I: the gold core, ringed with rubies ── */}
        <motion.g variants={grow} custom={0}>
          <circle cx={C} cy={C} r={112} fill="url(#tm-gold)" />
          <Ring r={111} stroke="#3c2808" width={2} />
          <Beads r={105} n={44} size={2.1} fill="#fbe7b4" />
          <Ring r={99} stroke="#7a5520" width={1} />
          {around(12).map((deg) => (
            <g key={deg} transform={`rotate(${deg} ${C} ${C})`}>
              <path d={petal(36, 95, 15)} fill="url(#tm-gold-petal)" stroke="#5a3c12" strokeWidth="1" />
              <path d={`M${C} ${C - 42} V${C - 86}`} stroke="#8a6224" strokeWidth="0.8" />
            </g>
          ))}
          {/* rubies set between the petal tips */}
          {around(12, 15).map((deg) => (
            <g key={deg} transform={`rotate(${deg} ${C} ${C})`}>
              <circle cx={C} cy={C - 88} r="4.6" fill="#e9cf8e" stroke="#5a3c12" strokeWidth="0.6" />
              <circle cx={C} cy={C - 88} r="3.2" fill="url(#tm-ruby)" />
            </g>
          ))}
          {around(8, 22.5).map((deg) => (
            <path key={deg} d={petal(28, 66, 13)} fill="#f0d9a0" stroke="#7a5520" strokeWidth="0.9" transform={`rotate(${deg} ${C} ${C})`} />
          ))}
          {/* the great ruby in its gold bezel */}
          <circle cx={C} cy={C} r={33} fill="#6e4b1c" />
          <Beads r={30} n={20} size={1.7} fill="#fbe7b4" />
          <circle cx={C} cy={C} r={25} fill="url(#tm-ruby)" stroke="#3a0410" strokeWidth="0.8" />
          <ellipse cx={C - 8} cy={C - 9} rx="7" ry="4" fill="#fff" opacity="0.5" transform={`rotate(-30 ${C - 8} ${C - 9})`} />
          <Veil rank={1} active={active === 1} />
          <Glow rank={1} active={active === 1} tint="#ff6b7d" />
        </motion.g>

        {/* pointer targets, on top of everything */}
        {[3, 2, 1].map((rank) => (
          <path key={rank} {...hit(rank)} className="cursor-pointer" />
        ))}
      </motion.svg>
    </div>
  )
}
