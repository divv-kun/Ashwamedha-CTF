import { useId } from 'react'

/**
 * Reusable SVG architecture: cusped (multifoil) arches, colonnades and
 * palace silhouettes, used as scenic backdrops across the palace.
 */

/**
 * Path for a Rajput-style cusped arch inside a w×h box (opening at the bottom).
 * With `contain`, the lobes beside the springing stay inside the jambs.
 */
export function cuspedArchPath(w, h, cusps = 7, contain = false) {
  const spring = h * 0.55
  const rx = w / 2
  let d = `M0 ${h} V${spring} `
  // Approximate the pointed arch with scalloped lobes.
  for (let i = 0; i < cusps; i++) {
    const a0 = Math.PI - (i / cusps) * Math.PI
    const a1 = Math.PI - ((i + 1) / cusps) * Math.PI
    const x1 = rx + Math.cos(a1) * rx
    const y1 = spring - Math.sin(a1) * (h - spring) * 1.0
    const am = (a0 + a1) / 2
    let cx = rx + Math.cos(am) * rx * 1.16
    if (contain) cx = Math.min(w, Math.max(0, cx))
    const cy = spring - Math.sin(am) * (h - spring) * 1.16
    d += `Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)} `
  }
  d += `V${h} Z`
  return d
}

/** A row of arches as a silhouette band, e.g. a distant colonnade. */
export function Colonnade({ count = 7, className = '', fill = '#1d140e', stroke = 'rgba(201,164,92,.25)', height = 360 }) {
  const W = 1200
  const H = height
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const bay = W / count
  const pier = bay * 0.18
  const archW = bay - pier
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <defs>
        <mask id={`colonnade-${uid}`}>
          <rect width={W} height={H} fill="white" />
          {Array.from({ length: count }, (_, i) => (
            <path
              key={i}
              d={cuspedArchPath(archW, H * 0.72)}
              transform={`translate(${i * bay + pier / 2} ${H * 0.28})`}
              fill="black"
            />
          ))}
        </mask>
      </defs>
      <rect width={W} height={H} fill={fill} mask={`url(#colonnade-${uid})`} />
      {Array.from({ length: count }, (_, i) => (
        <path
          key={i}
          d={cuspedArchPath(archW, H * 0.72)}
          transform={`translate(${i * bay + pier / 2} ${H * 0.28})`}
          fill="none"
          stroke={stroke}
          strokeWidth="1.2"
        />
      ))}
      <rect y={H * 0.22} width={W} height="6" fill={stroke} />
    </svg>
  )
}

/** Palace skyline: domes, chhatris and towers. */
export function PalaceSkyline({ className = '', fill = '#120c08' }) {
  return (
    <svg viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <g fill={fill}>
        {/* towers */}
        <rect x="120" y="130" width="90" height="290" />
        <path d="M110 130 Q165 40 220 130 Z" />
        <rect x="162" y="20" width="6" height="40" />
        <rect x="1390" y="130" width="90" height="290" />
        <path d="M1380 130 Q1435 40 1490 130 Z" />
        <rect x="1432" y="20" width="6" height="40" />
        {/* main body */}
        <rect x="210" y="230" width="1180" height="190" />
        {/* central dome */}
        <path d="M620 230 Q620 60 800 40 Q980 60 980 230 Z" />
        <rect x="796" y="0" width="8" height="45" />
        <circle cx="800" cy="10" r="8" />
        {/* chhatris */}
        {[330, 470, 1130, 1270].map((x) => (
          <g key={x}>
            <rect x={x - 34} y="200" width="68" height="30" />
            <path d={`M${x - 42} 200 Q${x} 130 ${x + 42} 200 Z`} />
            <rect x={x - 2} y="128" width="4" height="22" />
          </g>
        ))}
      </g>
      <g fill="#c9a45c" opacity="0.5">
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} x={260 + i * 80} y="300" width="10" height="26" rx="5" />
        ))}
      </g>
    </svg>
  )
}

/** Arched panel frame (stroke stays crisp at any size). */
export function ArchFrame({ className = '', stroke = '#c9a45c', strokeWidth = 1.2, fill = 'none' }) {
  return (
    <svg
      viewBox="0 0 100 140"
      preserveAspectRatio="none"
      className={className}
      aria-hidden
      fill={fill}
      stroke={stroke}
    >
      <path d={cuspedArchPath(100, 140, 9)} strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" />
      <path
        d={cuspedArchPath(92, 134, 9)}
        transform="translate(4 6)"
        strokeWidth={strokeWidth * 0.5}
        opacity="0.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/**
 * A carved sandstone column in the Rajput manner: stepped base, a pot
 * (kalasha) foot, a fluted shaft hung with a bell-chain (ghanta-mala),
 * a beaded mid-band, and a pot-and-foliage capital under bracket corbels.
 * Fixed proportions: size it by height and the width follows.
 */
export function CarvedPillar({ className = '', tone = 'sand' }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const c = tone === 'dark'
    ? ['#2a1f16', '#4a3828', '#231910', '#120c08']
    : ['#4d3a29', '#8a6c4a', '#5a4430', '#22180f']
  const g = `url(#${uid}-round)`
  return (
    <svg viewBox="0 0 64 480" className={className} aria-hidden preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`${uid}-round`} x1="0" x2="1">
          <stop offset="0" stopColor={c[3]} />
          <stop offset="0.3" stopColor={c[1]} />
          <stop offset="0.55" stopColor={c[2]} />
          <stop offset="1" stopColor={c[3]} />
        </linearGradient>
      </defs>
      {/* abacus and bracket corbels */}
      <rect x="0" y="0" width="64" height="9" fill={g} />
      <path d="M2 9 H62 L56 22 Q52 28 46 28 H18 Q12 28 8 22 Z" fill={g} />
      <path d="M8 22 Q12 28 18 28 H46 Q52 28 56 22" fill="none" stroke="rgba(0,0,0,.45)" />
      {/* pot-and-foliage capital */}
      <path d="M14 28 H50 Q54 44 46 54 Q40 60 32 60 Q24 60 18 54 Q10 44 14 28 Z" fill={g} />
      {[20, 27, 32, 37, 44].map((x) => (
        <path key={x} d={`M${x} 30 Q${x + (x < 32 ? -2 : x > 32 ? 2 : 0)} 42 ${x} 52`} stroke="rgba(0,0,0,.35)" fill="none" strokeWidth="1" />
      ))}
      <path d="M16 34 Q32 26 48 34" stroke="rgba(255,228,186,.18)" fill="none" />
      <rect x="18" y="60" width="28" height="6" fill={g} />
      <rect x="15" y="66" width="34" height="4" fill={c[3]} opacity="0.6" />
      {/* fluted shaft */}
      <rect x="18" y="70" width="28" height="318" fill={g} />
      {[22, 26, 30, 34, 38, 42].map((x) => (
        <path key={x} d={`M${x} 74 V384`} stroke="rgba(0,0,0,.3)" strokeWidth="1" />
      ))}
      <path d="M19.5 74 V384" stroke="rgba(255,228,186,.12)" />
      {/* bell-chain hanging from the capital */}
      <path d="M32 70 V118" stroke="rgba(0,0,0,.45)" strokeWidth="1.4" strokeDasharray="2 2" />
      <path d="M26 118 Q32 106 38 118 Z" fill={c[2]} stroke="rgba(0,0,0,.4)" />
      <circle cx="32" cy="121" r="1.6" fill="rgba(0,0,0,.5)" />
      {/* beaded mid-band */}
      <rect x="15" y="220" width="34" height="14" fill={g} />
      {[19, 25, 32, 39, 45].map((x) => (
        <circle key={x} cx={x} cy="227" r="2.2" fill="rgba(255,228,186,.16)" stroke="rgba(0,0,0,.35)" strokeWidth="0.6" />
      ))}
      {/* kalasha foot and stepped base */}
      <path d="M18 388 H46 Q54 400 50 414 Q46 422 32 422 Q18 422 14 414 Q10 400 18 388 Z" fill={g} />
      <path d="M16 404 Q32 398 48 404" stroke="rgba(0,0,0,.35)" fill="none" />
      <rect x="10" y="422" width="44" height="10" fill={g} />
      <rect x="5" y="432" width="54" height="12" fill={g} />
      <rect x="0" y="444" width="64" height="36" fill={g} />
      <path d="M0 444.5 H64 M5 432.5 H59 M10 422.5 H54" stroke="rgba(255,228,186,.16)" />
    </svg>
  )
}

/**
 * A cusped-arch niche: a carved stone surround around a dark recess, with
 * a brass hairline inside its edge. The box keeps the arch's proportions
 * (w:h), so the cusps never stretch. Children sit over the recess.
 */
export function ArchNiche({ w = 200, h = 260, cusps = 9, rim = 12, lit = 0.12, className = '', innerClassName = '', children }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const outer = cuspedArchPath(w, h, cusps, true)
  const inner = cuspedArchPath(w - rim * 2, h - rim, cusps, true)
  const line = cuspedArchPath(w - rim * 2 - 12, h - rim - 6, cusps, true)
  // Lamplight at the crown: an opaque mix of the recess dark and warm stone.
  const k = Math.min(1, lit * 3.5)
  const mix = (d, l) => Math.round(d + (l - d) * k)
  const glow = `rgb(${mix(26, 160)},${mix(18, 120)},${mix(12, 80)})`
  // Outlines leave the base open, so the niche can continue into a plinth or jambs.
  const open = (d) => d.replace(/\s*Z\s*$/, '')
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: `${w} / ${h}` }}>
      <svg viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={`${uid}-stone`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5a4430" />
            <stop offset="0.5" stopColor="#3d2e21" />
            <stop offset="1" stopColor="#251b13" />
          </linearGradient>
          <radialGradient id={`${uid}-recess`} cx="50%" cy="8%" r="95%">
            <stop offset="0" stopColor={glow} />
            <stop offset="0.45" stopColor="#1a120c" />
            <stop offset="1" stopColor="#0f0a07" />
          </radialGradient>
        </defs>
        <path d={outer} fill={`url(#${uid}-stone)`} />
        <path d={open(outer)} fill="none" stroke="rgba(255,228,186,.14)" />
        <path d={inner} transform={`translate(${rim} ${rim})`} fill={`url(#${uid}-recess)`} />
        <path d={open(inner)} transform={`translate(${rim} ${rim})`} fill="none" stroke="rgba(0,0,0,.6)" strokeWidth="2" />
        <path d={open(line)} transform={`translate(${rim + 6} ${rim + 6})`} fill="none" stroke="rgba(176,141,79,.3)" strokeWidth="0.8" />
      </svg>
      <div className={`absolute ${innerClassName}`} style={{ inset: `${(rim / h) * 100}% ${(rim / w) * 100}% 0` }}>
        {children}
      </div>
    </div>
  )
}
