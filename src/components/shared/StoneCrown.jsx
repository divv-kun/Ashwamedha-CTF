import { useId } from 'react'
import { cuspedArchPath } from './Architecture'

// The crown scales uniformly. CSS columns below it can grow with the text.
export default function StoneCrown({ lobes = 7, className = '' }) {
  const id = useId()
  const opening = cuspedArchPath(252, 118, lobes)
  return (
    <svg viewBox="0 0 300 84" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#deb181" />
          <stop offset=".24" stopColor="#a56948" />
          <stop offset="1" stopColor="#583022" />
        </linearGradient>
        <pattern id={id + '-leaf'} width="20" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 8Q5 8 10 2Q15 8 20 8Q15 8 10 14Z" fill="#5d3122" stroke="#e2b17c"/>
          <circle cx="10" cy="8" r="2" fill="#e2b17c"/>
        </pattern>
      </defs>
      <path fill={`url(#${id})`} d="M0 0H300V84H0Z"/>
      <path fill={`url(#${id}-leaf)`} d="M0 0H300V16H0Z"/>
      <path stroke="#47201a" d="M0 16H300M0 19H300" />
      <g transform="translate(24 6)" fill="none" strokeLinejoin="round">
        <path d={opening} stroke="#4e241b" strokeWidth="16" />
        <path d={opening} stroke="#cb895e" strokeWidth="12" />
        <path d={opening} stroke="#f4c584" strokeWidth="8" />
        <path d={opening} fill="#2a1014" stroke="#7b4129" strokeWidth="6" />
      </g>
      {[29,271].map(x => (
        <g key={x} transform={`translate(${x} 39)`} stroke="#efbd7d" fill="#733a2a">
          <path d="M0 -15L5 -6L15 0L5 6L0 15L-5 6L-15 0L-5 -6Z"/>
          <circle r="5" fill="#bc8050"/><circle r="2" fill="#ffe0a1"/>
        </g>
      ))}
      <path d="M0 75H32V84H0ZM268 75H300V84H268Z" fill="#995538" stroke="#e6b77c"/>
    </svg>
  )
}
