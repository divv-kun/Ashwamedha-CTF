/**
 * Golden cursor for fine pointers: a dot that tracks exactly and a
 * glowing ring that follows with easing and swells over interactive
 * elements. Disabled on touch devices and with reduced motion.
 */
import { useEffect, useRef, useState } from 'react'

export default function CustomCursor() {
  const dot = useRef(null)
  const ring = useRef(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine) and (hover: hover)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce) return
    setEnabled(true)
    document.documentElement.classList.add('has-royal-cursor')
    return () => document.documentElement.classList.remove('has-royal-cursor')
  }, [])

  useEffect(() => {
    if (!enabled) return
    let x = innerWidth / 2
    let y = innerHeight / 2
    let rx = x
    let ry = y
    let scale = 1
    let target = 1
    let raf
    let visible = false

    const move = (e) => {
      x = e.clientX
      y = e.clientY
      if (!visible) {
        visible = true
        rx = x
        ry = y
        dot.current.style.opacity = ring.current.style.opacity = '1'
      }
      const el = e.target.closest?.('a, button, [data-cursor="hover"], summary, input, textarea, select, label')
      target = el ? 2.1 : 1
    }
    const leave = () => {
      visible = false
      dot.current.style.opacity = ring.current.style.opacity = '0'
    }
    const down = () => (target = 0.8)
    const up = () => (target = 1)

    const loop = () => {
      rx += (x - rx) * 0.18
      ry += (y - ry) * 0.18
      scale += (target - scale) * 0.15
      dot.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
      ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale})`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-200">
      <div
        ref={ring}
        className="absolute top-0 left-0 h-9 w-9 rounded-full border border-gold-warm/70 opacity-0 transition-opacity duration-300"
        style={{ boxShadow: '0 0 18px rgba(228,199,131,.35), inset 0 0 10px rgba(228,199,131,.15)' }}
      />
      <div
        ref={dot}
        className="absolute top-0 left-0 h-1.5 w-1.5 rounded-full bg-gold-warm opacity-0"
        style={{ boxShadow: '0 0 10px 2px rgba(228,199,131,.8)' }}
      />
    </div>
  )
}
