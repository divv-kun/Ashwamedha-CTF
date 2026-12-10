import { useId } from 'react'

/**
 * Reusable SVG architecture: cusped (multifoil) arches, colonnades and
 * palace silhouettes, used as scenic backdrops across the palace.
 */

/** Path for a Rajput-style cusped arch inside a w×h box (opening at the bottom). */
export function cuspedArchPath(w, h, cusps = 7) {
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
    const cx = rx + Math.cos(am) * rx * 1.16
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
