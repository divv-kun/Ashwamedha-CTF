/**
 * The Ashwamedha seal: an eight-pointed star within a lotus ring,
 * cut with circuit traces: ancient insignia, modern discipline.
 */
export default function RoyalSeal({ size = 48, className = '', spin = false, title = 'Ashwamedha seal' }) {
  const petals = Array.from({ length: 16 }, (_, i) => (i / 16) * 360)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id="seal-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3dfa6" />
          <stop offset="0.5" stopColor="#c9a45c" />
          <stop offset="1" stopColor="#8a6a32" />
        </linearGradient>
      </defs>
      <g style={spin ? { transformOrigin: '60px 60px', animation: 'spin 60s linear infinite' } : undefined}>
        <circle cx="60" cy="60" r="57" fill="none" stroke="url(#seal-gold)" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="52" fill="none" stroke="url(#seal-gold)" strokeWidth="0.6" strokeDasharray="1.5 3" />
        {petals.map((a) => (
          <path
            key={a}
            d="M60 9 Q64 16 60 22 Q56 16 60 9Z"
            fill="url(#seal-gold)"
            opacity="0.85"
            transform={`rotate(${a} 60 60)`}
          />
        ))}
      </g>
      <circle cx="60" cy="60" r="36" fill="#4a101b" stroke="url(#seal-gold)" strokeWidth="1.2" />
      <path
        d="M60 28 L66 52 L90 60 L66 68 L60 92 L54 68 L30 60 L54 52 Z"
        fill="none"
        stroke="url(#seal-gold)"
        strokeWidth="1.4"
      />
      <path
        d="M60 37 L71 49 L83 60 L71 71 L60 83 L49 71 L37 60 L49 49 Z"
        fill="none"
        stroke="url(#seal-gold)"
        strokeWidth="0.7"
        opacity="0.7"
      />
      {/* circuit traces */}
      <g stroke="#e4c783" strokeWidth="0.8" fill="none" opacity="0.55">
        <path d="M60 60 H76 L80 56" />
        <path d="M60 60 V44 L56 40" />
        <path d="M60 60 L48 72" />
      </g>
      <g fill="#e4c783">
        <circle cx="80" cy="56" r="1.6" />
        <circle cx="56" cy="40" r="1.6" />
        <circle cx="48" cy="72" r="1.6" />
      </g>
      <circle cx="60" cy="60" r="6" fill="url(#seal-gold)" />
    </svg>
  )
}
