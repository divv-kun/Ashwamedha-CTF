/** Ornamental roundel emblems: scroll, shield, seal, quill, blade, gate. */
export default function RoyalEmblem({ kind, className = '' }) {
  const common = {
    viewBox: '0 0 64 64',
    className,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  if (kind === 'scroll')
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="30" strokeWidth="0.8" opacity="0.5" />
        <path d="M18 18 h26 a4 4 0 0 1 4 4 v20 a4 4 0 0 0 4 4 H24 a4 4 0 0 1 -4 -4 V22 a4 4 0 0 0 -4 -4 a4 4 0 0 0 -4 4 v2 h8" />
        <path d="M26 26 h14 M26 31 h14 M26 36 h9" opacity="0.8" />
        <path d="M44 34 l3 -3 l3 3 l-3 3 z" fill="currentColor" stroke="none" />
      </svg>
    )
  if (kind === 'shield')
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="30" strokeWidth="0.8" opacity="0.5" />
        <path d="M32 10 L49 16 V30 C49 41 41 49 32 54 C23 49 15 41 15 30 V16 Z" />
        <path d="M32 16 L44 20 V30 C44 38 39 44 32 48 C25 44 20 38 20 30 V20 Z" opacity="0.6" />
        <path d="M32 22 L36 30 L32 40 L28 30 Z" fill="currentColor" stroke="none" opacity="0.85" />
        <path d="M24 30 H40" />
      </svg>
    )
  if (kind === 'quill')
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="30" strokeWidth="0.8" opacity="0.5" />
        <path d="M46 12 C34 16 24 28 20 46 C30 40 40 30 46 12 Z" />
        <path d="M46 12 L26 40" opacity="0.7" />
        <path d="M20 46 L16 52" />
        <path d="M14 54 H40" opacity="0.6" />
      </svg>
    )
  if (kind === 'blade')
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="30" strokeWidth="0.8" opacity="0.5" />
        <path d="M32 8 L36 14 V38 H28 V14 Z" />
        <path d="M22 38 H42 M32 38 V50" />
        <circle cx="32" cy="53" r="3" />
        <path d="M32 16 V34" opacity="0.5" />
        <path d="M32 6 l2 -3 M32 6 l-2 -3" opacity="0.8" />
      </svg>
    )
  if (kind === 'gate')
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="30" strokeWidth="0.8" opacity="0.5" />
        <path d="M14 52 V28 Q14 14 32 10 Q50 14 50 28 V52" />
        <path d="M20 52 V30 Q20 20 32 16 Q44 20 44 30 V52" opacity="0.7" />
        <path d="M32 16 V52 M20 34 H44 M20 43 H44" opacity="0.5" />
        <path d="M10 52 H54" />
      </svg>
    )
  // seal: investigative insignia
  return (
    <svg {...common}>
      <circle cx="32" cy="32" r="30" strokeWidth="0.8" opacity="0.5" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M32 6 L34 12 L30 12 Z" fill="currentColor" stroke="none" transform={`rotate(${i * 30} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="18" />
      <circle cx="30" cy="30" r="7" />
      <path d="M35 35 L42 42" strokeWidth="2.2" />
      <path d="M27 30 h6 M30 27 v6" opacity="0.7" />
    </svg>
  )
}
