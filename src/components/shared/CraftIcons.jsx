/**
 * Custom line-art icons drawn from Indian craft forms (temple bells, conch,
 * palm-leaf letters, water clocks, chhatri pavilions, lotus buds), in one
 * consistent hand: 24-unit grid, round joins, fine secondary strokes.
 * Each takes `size` and `className`, like the generic icon set it replaces.
 */

function Icon({ size = 18, className = '', strokeWidth = 1.4, children, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

const fine = { strokeWidth: 0.8, opacity: 0.75 }

/** Panchang: a calendar tablet crowned with a sun wheel. */
export function CalendarDays(p) {
  return (
    <Icon {...p}>
      <path d="M4 9 H20 V20 H4 Z" />
      <path d="M4 12 H20" {...fine} />
      <circle cx="12" cy="5.5" r="2.4" />
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <path key={r} d="M12 1.6 V2.4" transform={`rotate(${r} 12 5.5)`} {...fine} />
      ))}
      <path d="M8 15.5 h.01 M12 15.5 h.01 M16 15.5 h.01 M8 18 h.01 M12 18 h.01" strokeWidth="1.8" />
    </Icon>
  )
}

/** Ghati: the sinking-bowl water clock. */
export function Hourglass(p) {
  return (
    <Icon {...p}>
      <path d="M3.5 11 H20.5" />
      <path d="M5 11 Q5 20 12 20 Q19 20 19 11" />
      <path d="M8.5 13.5 Q12 16 15.5 13.5" {...fine} />
      <path d="M12 3 V7.5" />
      <path d="M12 7.5 Q10.6 9 12 9.6 Q13.4 9 12 7.5 Z" fill="currentColor" stroke="none" />
      <path d="M9 3 H15" {...fine} />
    </Icon>
  )
}

/** Mohur: a stack of gold coins under a lotus bud. */
export function Coins(p) {
  return (
    <Icon {...p}>
      <ellipse cx="12" cy="17.5" rx="7" ry="2.5" />
      <path d="M5 17.5 V14.5 M19 17.5 V14.5" />
      <ellipse cx="12" cy="14.5" rx="7" ry="2.5" />
      <path d="M5 14.5 V11.5 M19 14.5 V11.5" {...fine} />
      <ellipse cx="12" cy="11.5" rx="7" ry="2.5" {...fine} />
      <path d="M12 3 Q14.5 5.5 12 8 Q9.5 5.5 12 3 Z" />
    </Icon>
  )
}

/** Chhatri pavilion over a marker point. */
export function MapPin(p) {
  return (
    <Icon {...p}>
      <path d="M5.5 9.5 Q12 1.5 18.5 9.5 Z" />
      <path d="M12 2.2 V0.8" {...fine} />
      <path d="M4.5 9.5 H19.5" />
      <path d="M7 9.5 V15 M17 9.5 V15" {...fine} />
      <path d="M12 12 C9.8 12 8.6 13.6 8.6 15.2 C8.6 17.6 12 21.5 12 21.5 C12 21.5 15.4 17.6 15.4 15.2 C15.4 13.6 14.2 12 12 12 Z" />
      <circle cx="12" cy="15.2" r="1.1" fill="currentColor" stroke="none" />
    </Icon>
  )
}

/** Shankh: the conch that announces an opening. */
export function Radio(p) {
  return (
    <Icon {...p}>
      <path d="M6 15 C4 12 5 7 9.5 5.5 C14 4 18.5 6.5 19 10.5 C19.5 14 16.5 17 13 17 L8.5 19.5 Z" />
      <path d="M9.5 8.5 C12 7.5 15 8.5 15.5 11 C15.8 12.8 14.5 14 13 14" {...fine} />
      <path d="M2.5 9 Q1.5 11 2.5 13 M21.5 4.5 Q23 6 22.6 8" {...fine} />
    </Icon>
  )
}

/** Palm-leaf letter tied with a sealed cord. */
export function Mail(p) {
  return (
    <Icon {...p}>
      <path d="M2.5 8 Q12 5.5 21.5 8 V16 Q12 18.5 2.5 16 Z" />
      <path d="M5 10.5 H19 M5 13.5 H19" {...fine} />
      <path d="M12 6.6 V17.4" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
    </Icon>
  )
}

/** Ghanta: temple bell. */
export function Phone(p) {
  return (
    <Icon {...p}>
      <path d="M12 1.5 V3.5" />
      <circle cx="12" cy="4.6" r="1.1" />
      <path d="M7 17 C7 11 8 6 12 5.7 C16 6 17 11 17 17" />
      <path d="M5 17 H19 Q19 19 12 19 Q5 19 5 17 Z" />
      <path d="M12 19 V21" />
      <circle cx="12" cy="21.6" r="0.6" fill="currentColor" stroke="none" />
      <path d="M8.6 11 H15.4" {...fine} />
    </Icon>
  )
}

/** Crossed spear-heads. */
export function X(p) {
  return (
    <Icon {...p}>
      <path d="M5 5 L19 19 M19 5 L5 19" />
      <path d="M12 9.6 L14.4 12 L12 14.4 L9.6 12 Z" fill="currentColor" stroke="none" />
    </Icon>
  )
}

function Arrow({ rotate = 0, ...p }) {
  return (
    <Icon {...p}>
      <g transform={`rotate(${rotate} 12 12)`}>
        <path d="M3 12 H18" />
        <path d="M13 6.5 Q16 10 21 12 Q16 14 13 17.5" />
        <path d="M3 9.5 V14.5" {...fine} />
      </g>
    </Icon>
  )
}
export const ArrowRight = (p) => <Arrow {...p} />
export const ArrowLeft = (p) => <Arrow rotate={180} {...p} />
export const ArrowUpRight = (p) => <Arrow rotate={-45} {...p} />

/** Arrow leaving a carved window. */
export function ExternalLink(p) {
  return (
    <Icon {...p}>
      <path d="M11 4 H5 Q4 4 4 5 V19 Q4 20 5 20 H19 Q20 20 20 19 V13" />
      <path d="M10 14 L20 4" />
      <path d="M14.5 3.5 Q17 4.5 20.5 3.5 Q19.5 7 20.5 9.5" />
    </Icon>
  )
}

/** Lotus bud descending into a tray. */
export function Download(p) {
  return (
    <Icon {...p}>
      <path d="M12 2.5 V13" />
      <path d="M7.5 9 Q10 11.5 12 15.5 Q14 11.5 16.5 9" />
      <path d="M3.5 16.5 V19.5 Q3.5 20.5 4.5 20.5 H19.5 Q20.5 20.5 20.5 19.5 V16.5" />
      <path d="M7 18 H17" {...fine} />
    </Icon>
  )
}

/** Unrolled map scroll with a route. */
export function Map(p) {
  return (
    <Icon {...p}>
      <path d="M5 5 H19 V19 H5 Z" />
      <path d="M3.5 4 Q5 2.5 6.5 4 V20 Q5 21.5 3.5 20 Z M17.5 4 Q19 2.5 20.5 4 V20 Q19 21.5 17.5 20 Z" />
      <path d="M9 16 Q11 12 10 10 Q9.5 8 13 8 Q15 8 14.5 6.5" {...fine} strokeDasharray="1.4 1.4" />
      <path d="M14.2 14.2 L15.8 15.8 M15.8 14.2 L14.2 15.8" />
    </Icon>
  )
}

/** Bell with sound rings. */
export function Volume2(p) {
  return (
    <Icon {...p}>
      <path d="M5 16 C5 11 6 6.5 9.5 6.3 C13 6.5 14 11 14 16 Z" />
      <path d="M3.5 16 H15.5" />
      <path d="M9.5 16 V18.5" />
      <path d="M9.5 3.5 V6.3" {...fine} />
      <path d="M17 9 Q18.5 11 17 13 M19.5 7 Q22.5 11 19.5 15" {...fine} />
    </Icon>
  )
}

/** Bell, silenced. */
export function VolumeX(p) {
  return (
    <Icon {...p}>
      <path d="M5 16 C5 11 6 6.5 9.5 6.3 C13 6.5 14 11 14 16 Z" />
      <path d="M3.5 16 H15.5" />
      <path d="M9.5 16 V18.5" />
      <path d="M9.5 3.5 V6.3" {...fine} />
      <path d="M17.5 9.5 L21.5 13.5 M21.5 9.5 L17.5 13.5" />
    </Icon>
  )
}

/** Twin chevrons to a pillar: pass ahead. */
export function SkipForward(p) {
  return (
    <Icon {...p}>
      <path d="M4 6 L10 12 L4 18" />
      <path d="M10 6 L16 12 L10 18" />
      <path d="M19.5 5 V19" />
      <path d="M18 5 H21 M18 19 H21" {...fine} />
    </Icon>
  )
}
