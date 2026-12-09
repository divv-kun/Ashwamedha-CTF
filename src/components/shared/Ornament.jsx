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
      className={`mx-auto block max-w-full text-gold ${className}`}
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

/** Corner flourishes for manuscript panels. */
export function CornerFlourish({ className = '' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none" stroke="currentColor">
      <path d="M2 38 V12 Q2 2 12 2 H38" strokeWidth="1" />
      <path d="M8 38 V16 Q8 8 16 8 H38" strokeWidth="0.6" opacity="0.6" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function FramedPanel({ children, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <CornerFlourish className="pointer-events-none absolute top-2 left-2 h-8 w-8 text-gold/60" />
      <CornerFlourish className="pointer-events-none absolute top-2 right-2 h-8 w-8 rotate-90 text-gold/60" />
      <CornerFlourish className="pointer-events-none absolute bottom-2 left-2 h-8 w-8 -rotate-90 text-gold/60" />
      <CornerFlourish className="pointer-events-none absolute right-2 bottom-2 h-8 w-8 rotate-180 text-gold/60" />
      {children}
    </div>
  )
}
