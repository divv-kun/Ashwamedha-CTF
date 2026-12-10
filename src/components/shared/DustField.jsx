/**
 * Sparse dust caught in the clerestory light. Motes drift slowly through
 * the whole page but are only visible where they cross the shaft of light
 * defined in PalaceEnvironment (same angle and band), the way dust shows in
 * a sunbeam and vanishes in shadow. Pauses when the tab is hidden; off
 * with reduced motion.
 */
import { useEffect, useRef } from 'react'
import { LIGHT } from './PalaceEnvironment'

const MAX_MOTES = 40

export default function DustField() {
  const ref = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const c = ref.current
    const ctx = c.getContext('2d')
    let w, h, parts, raf, dx, dy, len
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const rad = (LIGHT.angle * Math.PI) / 180

    const resize = () => {
      w = c.width = innerWidth * dpr
      h = c.height = innerHeight * dpr
      c.style.width = innerWidth + 'px'
      c.style.height = innerHeight + 'px'
      // Same projection CSS uses for linear-gradient(angle).
      dx = Math.sin(rad)
      dy = -Math.cos(rad)
      len = Math.abs(w * dx) + Math.abs(h * dy)
      const n = Math.min(MAX_MOTES, Math.round((innerWidth * innerHeight) / 34000))
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: (0.5 + Math.random() * 1.1) * dpr,
        vx: (0.02 + Math.random() * 0.06) * dpr,
        vy: (0.01 + Math.random() * 0.05) * dpr,
        a: 0.45 + Math.random() * 0.4,
        p: Math.random() * Math.PI * 2,
      }))
    }

    // 0 in shadow, 1 at the centre of the light band.
    const lit = (x, y) => {
      const t = ((x - w / 2) * dx + (y - h / 2) * dy) / len + 0.5
      const d = (t - LIGHT.center) / (LIGHT.width * 1.4)
      return Math.exp(-d * d)
    }

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h)
      for (const p of parts) {
        // Slow settling drift down and across, with a faint sway.
        p.x += p.vx + Math.sin(t * 0.00025 + p.p) * 0.05 * dpr
        p.y += p.vy
        if (p.y > h + 10) p.y = -10
        if (p.x > w + 10) p.x = -10
        const l = lit(p.x, p.y)
        if (l < 0.03) continue
        ctx.beginPath()
        ctx.fillStyle = `rgba(246,228,192,${(p.a * l).toFixed(3)})`
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(draw)
    }

    const vis = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) raf = requestAnimationFrame(draw)
    }

    resize()
    raf = requestAnimationFrame(draw)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', vis)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', vis)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-1" />
}
