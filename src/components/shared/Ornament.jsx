/**
 * Carved ornamental divider whose lines are drawn in by anime.js
 * when it scrolls into view.
 */
import { useEffect, useRef } from 'react'
import { animate, stagger, svg } from 'animejs'

export function OrnamentDivider({ className = '', width = 320 }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const paths = el.querySelectorAll('[data-draw]')
    const drawables = svg.createDrawable(paths)
    drawables.forEach((d) => d.setAttribute('draw', '0 0'))
    let anim
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        anim = animate(drawables, {
          draw: ['0.5 0.5', '0 1'],
          duration: 1600,
          delay: stagger(120),
          ease: 'inOutQuart',
        })
        obs.disconnect()
      },
      { threshold: 0.6 },
    )
    obs.observe(el)
    return () => {
      obs.disconnect()
      anim?.revert()
    }
  }, [])

  return (
    <svg
      ref={ref}
      viewBox="0 0 320 28"
      width={width}
      className={`mx-auto block max-w-full text-brass-light ${className}`}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <path data-draw d="M4 14 H124" strokeWidth="0.8" />
      <path data-draw d="M196 14 H316" strokeWidth="0.8" />
      <path data-draw d="M124 14 C134 4 146 4 152 14 C146 24 134 24 124 14 Z" strokeWidth="1" />
      <path data-draw d="M196 14 C186 4 174 4 168 14 C174 24 186 24 196 14 Z" strokeWidth="1" />
      <path data-draw d="M160 2 L170 14 L160 26 L150 14 Z" strokeWidth="1.1" />
      <circle cx="160" cy="14" r="2.5" fill="currentColor" stroke="none" />
      <circle cx="40" cy="14" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="280" cy="14" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** Brass corner inlay: two set-in lines meeting at a small four-petal rosette. */
export function BrassCorner({ className = '' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true" fill="none">
      <path d="M1 35 V9 M9 1 H35" stroke="#8f6f3a" strokeWidth="1" />
      <path d="M5 35 V12 Q5 5 12 5 H35" stroke="#b08d4f" strokeWidth="0.6" opacity="0.7" />
      <g transform="translate(5 5)" fill="#a8864a">
        <path d="M0 -3.6 Q1.4 0 0 3.6 Q-1.4 0 0 -3.6Z" />
        <path d="M-3.6 0 Q0 1.4 3.6 0 Q0 -1.4 -3.6 0Z" />
      </g>
      <circle cx="5" cy="5" r="1" fill="#d6be8a" />
    </svg>
  )
}

/**
 * Recessed carved panel set in a bevelled stone frame, with brass corner
 * inlays. `className` styles the inner panel (padding, grid); `outer`
 * styles the frame (width, margins).
 */
export function FramedPanel({ children, className = '', outer = '' }) {
  return (
    <div className={`stone-frame ${outer}`}>
      <div className={`carved-panel ${className}`}>
        <BrassCorner className="pointer-events-none absolute top-1 left-1 h-7 w-7" />
        <BrassCorner className="pointer-events-none absolute top-1 right-1 h-7 w-7 rotate-90" />
        <BrassCorner className="pointer-events-none absolute bottom-1 left-1 h-7 w-7 -rotate-90" />
        <BrassCorner className="pointer-events-none absolute right-1 bottom-1 h-7 w-7 rotate-180" />
        {children}
      </div>
    </div>
  )
}
