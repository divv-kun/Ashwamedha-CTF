import { useId } from 'react'

/**
 * A pressed wax seal: an irregular poured edge, a raised rim and the
 * Ashwamedha lotus-star struck into it. `tone` picks the wax.
 */
const TONES = {
  red: { hi: '#c0453a', mid: '#8e2219', lo: '#4f0f0b' },
  maroon: { hi: '#a1344a', mid: '#6a1a2a', lo: '#360a13' },
}

// Poured edge: a circle with uneven lobes where the wax spread.
const EDGE = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2
  const r = 46 + Math.sin(i * 2.7) * 2.6 + Math.cos(i * 1.3) * 1.8
  return `${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`
})
const EDGE_PATH = `M${EDGE[0]} ` + EDGE.slice(1).map((p, i) => `Q${EDGE[i]} ${p}`).join(' ') + ' Z'

export default function WaxSeal({ size = 88, tone = 'red', className = '' }) {
  const t = TONES[tone] || TONES.red
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <radialGradient id={`${uid}-wax`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor={t.hi} />
          <stop offset="0.55" stopColor={t.mid} />
          <stop offset="1" stopColor={t.lo} />
        </radialGradient>
        <radialGradient id={`${uid}-pit`} cx="60%" cy="65%" r="70%">
          <stop offset="0" stopColor={t.hi} stopOpacity="0.7" />
          <stop offset="1" stopColor={t.lo} />
        </radialGradient>
      </defs>
      <ellipse cx="52" cy="55" rx="46" ry="44" fill="rgba(0,0,0,.35)" />
      <path d={EDGE_PATH} fill={`url(#${uid}-wax)`} />
      {/* the struck die: a sunken disc with a raised rim */}
      <circle cx="50" cy="50" r="31" fill={`url(#${uid}-pit)`} />
      <circle cx="50" cy="50" r="31" fill="none" stroke={t.hi} strokeOpacity="0.55" strokeWidth="1.6" />
      <circle cx="50" cy="50" r="27" fill="none" stroke={t.lo} strokeWidth="0.8" strokeDasharray="1.2 2" />
      {/* lotus-star in relief: shadow, light, body */}
      {[
        ['translate(0.7 0.7)', t.lo],
        ['translate(-0.6 -0.6)', t.hi],
        ['', t.mid],
      ].map(([tr, fill]) => (
        <g key={fill} transform={tr} fill={fill}>
          <path d="M50 30 L54 46 L70 50 L54 54 L50 70 L46 54 L30 50 L46 46 Z" />
          {[45, 135, 225, 315].map((r) => (
            <path key={r} d="M50 34 Q53 41 50 45 Q47 41 50 34Z" transform={`rotate(${r} 50 50)`} />
          ))}
        </g>
      ))}
      <circle cx="50" cy="50" r="3" fill={t.hi} opacity="0.8" />
      {/* a glint on the wax */}
      <path d="M26 30 Q32 20 44 17" stroke="rgba(255,220,200,.35)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </svg>
  )
}
